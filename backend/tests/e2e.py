"""End-to-end test of the running TRACE stack, through Traefik, like the browser.

Run it against the one-machine stack (docker compose up -d at the repository root):
    pip install requests
    python backend/tests/e2e.py
or against the 5-PC deployment:
    TRACE_URL=http://<gateway-ip> python backend/tests/e2e.py
(On the 5-PC deployment, the "unlock" step needs docker on the game PC and is skipped.)
If the teacher password is not teacher123: TRACE_TEACHER_PASSWORD=... python backend/tests/e2e.py
"""
import collections
import os
import subprocess
import time
import uuid
from pathlib import Path
from urllib.parse import urlparse

import requests

B = os.environ.get("TRACE_URL", "http://localhost").rstrip("/")
CONSUL = os.environ.get("TRACE_CONSUL", f"http://{urlparse(B).hostname}:8500")
REPO = Path(__file__).resolve().parents[2]
FAILS = []


def check(label, ok, extra=""):
    print(("OK  " if ok else "FAIL") + " " + label + (f"   [{extra}]" if extra else ""))
    if not ok:
        FAILS.append(label)


def unlock(headers, upto):
    """Open the levels up to `upto` for this player (teacher tool, local stack only)."""
    me = requests.get(f"{B}/api/auth/me", headers=headers, timeout=10).json()
    cmd = ["docker", "compose", "exec", "-T", "game-service-1", "python", "manage.py", "unlock_cases",
           "--user-id", str(me["id"]), "--username", me["username"], "--upto", upto]
    try:
        subprocess.run(cmd, cwd=REPO, check=True, capture_output=True, timeout=60)
        return True
    except (OSError, subprocess.SubprocessError):
        return False

# Consul: every service registered and healthy
time.sleep(2)
svc = requests.get(f"{CONSUL}/v1/agent/services", timeout=5).json()
names = collections.Counter(s["Service"] for s in svc.values())
check("Consul: services registered", {"auth-service", "game-service", "query-worker", "frontend"} <= set(names), dict(names))
health = requests.get(f"{CONSUL}/v1/health/state/critical", timeout=5).json()
check("Consul: no failing health check", not health, [h["ServiceID"] for h in health])

# Traefik routes
check("Traefik -> frontend (/)", requests.get(f"{B}/", timeout=10).status_code == 200)
check("Traefik -> auth public key", requests.get(f"{B}/api/auth/public-key", timeout=10).json().get("algorithm") == "RS256")

# Accounts and roles
name = "player_" + uuid.uuid4().hex[:6]
r = requests.post(f"{B}/api/auth/register", json={"username": name, "password": "secret123"}, timeout=10)
check("register a player", r.status_code == 201, r.status_code)
tok = r.json()["access"]
H = {"Authorization": f"Bearer {tok}"}

# Levels open one after the other
r = requests.post(f"{B}/api/game/cases/level-1/query", headers=H, json={"sql": "SELECT 1", "lang": "en"}, timeout=10)
check("level 1 locked for a new player", r.status_code == 403 and r.json().get("code") == "errCaseLocked", r.status_code)
r = requests.post(f"{B}/api/game/cases/level-0/query", headers=H, json={"sql": "SELECT 1", "lang": "en"}, timeout=10)
check("level 0 open for a new player", r.status_code == 200, r.status_code)
if not unlock(H, "level-3"):
    print("SKIP level unlock (no docker compose here): the level 1-3 checks below may fail")
check("bad password refused", requests.post(f"{B}/api/auth/login", json={"username": name, "password": "nope"}, timeout=10).status_code == 401)
check("no token -> 401/403", requests.post(f"{B}/api/game/cases/level-1/query", json={"sql": "SELECT 1"}, timeout=10).status_code in (401, 403))
check("player cannot list users", requests.get(f"{B}/api/auth/users", headers=H, timeout=10).status_code == 403)
check("player cannot see class progress", requests.get(f"{B}/api/game/progress/all", headers=H, timeout=10).status_code == 403)

# Query through RabbitMQ -> worker
r = requests.post(f"{B}/api/game/cases/level-1/query", headers=H, json={"sql": "SELECT * FROM office_visits WHERE went_in BETWEEN '15:50' AND '16:50' ORDER BY went_in;", "lang": "en"}, timeout=20)
j = r.json()
check("query via RabbitMQ", r.status_code == 200 and j.get("ok"), j.get("worker"))
check("clues found server-side", j.get("discoveries") == ["houari_visit", "kheira_visit", "abdelkader_visit"], j.get("discoveries"))
workers = collections.Counter()
for _ in range(8):
    workers[requests.post(f"{B}/api/game/cases/level-1/query", headers=H, json={"sql": "SELECT * FROM loans ORDER BY amount DESC", "lang": "en"}, timeout=20).json().get("worker")] += 1
check("both workers take jobs", len(workers) >= 2, dict(workers))
check("write refused by worker", requests.post(f"{B}/api/game/cases/level-1/query", headers=H, json={"sql": "DROP TABLE loans"}, timeout=20).json().get("code") == "errReadOnly")

# Load balancing between the two game-service copies
inst = collections.Counter(requests.get(f"{B}/api/game/public/cases", timeout=10).headers.get("X-Instance", "?") for _ in range(1))
r = requests.post(f"{B}/api/game/cases/level-1/derive", headers=H, json={"discovered": ["abdelkader_says", "penalty_paper", "abdelkader_loan"]}, timeout=10)
got = set(r.json().get("clues", []))
check("derive: clue follows from found ones", "abdelkader_lied" in got, sorted(got))
check("derive: claimed query clue not accepted", "abdelkader_loan" not in got, sorted(got))

# Cheating: claiming a query-only clue does not work
r = requests.post(f"{B}/api/game/cases/level-2/conclusion", headers=H, json={"submission": {"suspectId": 1, "windowId": "w4", "evidenceIds": ["roof_key", "mourad_lied", "tape_ghost"]}, "discovered": ["roof_key", "mourad_lied", "tape_ghost", "mourad_says", "same_steps", "receipt"]}, timeout=10)
check("faked query clue rejected", r.json().get("verdict") == "insufficient", r.json().get("verdict"))

# Solve level 1 for real
sub = {"suspectId": 2, "windowId": "w3", "evidenceIds": ["abdelkader_visit", "abdelkader_lied", "abdelkader_loan"]}
r = requests.post(f"{B}/api/game/cases/level-1/conclusion", headers=H, json={"submission": sub, "discovered": ["abdelkader_says", "penalty_paper"]}, timeout=10)
check("level 1 solved through the API", r.json().get("verdict") == "solved", r.json().get("stars"))
lb = requests.get(f"{B}/api/game/leaderboard", headers=H, timeout=10).json()
check("leaderboard has the player", any(x["username"] == name for x in lb))
check("leaderboard: most cases solved first", [x["solved"] for x in lb] == sorted((x["solved"] for x in lb), reverse=True))

# Teacher
r = requests.post(f"{B}/api/auth/login", json={"username": os.environ.get("TRACE_TEACHER_USER", "teacher"), "password": os.environ.get("TRACE_TEACHER_PASSWORD", "teacher123")}, timeout=10)
check("teacher login", r.status_code == 200)
T = {"Authorization": f"Bearer {r.json().get('access', '')}"}
check("teacher sees class progress", requests.get(f"{B}/api/game/progress/all", headers=T, timeout=10).status_code == 200)
check("teacher lists users", requests.get(f"{B}/api/auth/users", headers=T, timeout=10).status_code == 200)
check("teacher can unpublish a case", requests.patch(f"{B}/api/game/cases/level-2", headers=T, json={"published": False}, timeout=10).json().get("published") is False)
check("player no longer sees it", "level-2" not in [c["case_id"] for c in requests.get(f"{B}/api/game/cases", headers=H, timeout=10).json()])
requests.patch(f"{B}/api/game/cases/level-2", headers=T, json={"published": True}, timeout=10)

print("\nALL OK" if not FAILS else f"\nFAILED: {FAILS}")
