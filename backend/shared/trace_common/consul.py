"""Service registry (Consul): every TRACE service registers itself at start-up,
and finds the others by name instead of by a fixed address.

Environment:
  CONSUL_URL        e.g. http://consul:8500 (on another server: http://<ip>:8500)
  SERVICE_NAME      e.g. game-service
  SERVICE_ADDRESS   the address other servers use to reach this one
                    (defaults to this container's IP; set the host's LAN IP
                    when services run on different machines)
  SERVICE_PORT      the port other servers use (the published port)
  SERVICE_ID        unique id of this instance (defaults to name-hostname)
  TRAEFIK_RULE      if set, Traefik routes this rule to the service
"""
from __future__ import annotations

import os
import socket
import sys
import threading
import time

import requests

CONSUL_URL = os.environ.get("CONSUL_URL", "http://consul:8500").rstrip("/")


def _own_address() -> str:
    return os.environ.get("SERVICE_ADDRESS") or socket.gethostbyname(socket.gethostname())


def service_id() -> str:
    name = os.environ.get("SERVICE_NAME", "service")
    return os.environ.get("SERVICE_ID") or f"{name}-{socket.gethostname()}"


def register(name: str, port: int, *, http_check: str | None = None, ttl: bool = False, tags: list[str] | None = None) -> str:
    """Register this instance. Waits for Consul as long as needed (it may start later)."""
    sid = service_id()
    tags = list(tags or [])
    rule = os.environ.get("TRAEFIK_RULE")
    if rule:
        router = name.replace("_", "-")
        tags += [
            "traefik.enable=true",
            f"traefik.http.routers.{router}.rule={rule}",
            f"traefik.http.routers.{router}.entrypoints=web",
            f"traefik.http.services.{router}.loadbalancer.server.port={port}",
        ]
    address = _own_address()
    body: dict = {"ID": sid, "Name": name, "Address": address, "Port": port, "Tags": tags}
    if http_check:
        body["Check"] = {
            "HTTP": f"http://{address}:{port}{http_check}",
            "Interval": "10s",
            "Timeout": "3s",
            "DeregisterCriticalServiceAfter": "1m",
        }
    elif ttl:
        body["Check"] = {"TTL": "20s", "DeregisterCriticalServiceAfter": "1m"}
    _bodies[sid] = body
    attempt = 0
    while not _put(body):
        attempt += 1
        if attempt <= 5 or attempt % 15 == 0:
            print(f"[consul] not reachable at {CONSUL_URL}; retry {attempt} (is the gateway PC started?)", flush=True)
        time.sleep(2)
    print(f"[consul] registered {sid} at {address}:{port}", flush=True)
    return sid


# What each instance sent to Consul, so it can register again if Consul forgets it
# (Consul runs in dev mode: a restart of the gateway PC empties its catalog).
_bodies: dict[str, dict] = {}


def _put(body: dict) -> bool:
    try:
        r = requests.put(f"{CONSUL_URL}/v1/agent/service/register", json=body, timeout=3)
        return r.ok
    except requests.RequestException:
        return False


def _ensure(sid: str) -> None:
    """Register again if Consul no longer knows this instance."""
    try:
        r = requests.get(f"{CONSUL_URL}/v1/agent/service/{sid}", timeout=3)
    except requests.RequestException:
        return  # Consul unreachable: try again on the next round
    if r.status_code == 404 and _put(_bodies[sid]):
        print(f"[consul] Consul had forgotten {sid}: registered again", flush=True)


def watch(sid: str, every: float = 10.0) -> None:
    """Keep this instance registered for as long as the process lives (blocks)."""
    while True:
        time.sleep(every)
        _ensure(sid)


def heartbeat(sid: str, every: float = 5.0) -> None:
    """Keep a TTL check passing, and the instance registered, from a background thread."""

    def beat() -> None:
        while True:
            try:
                r = requests.put(f"{CONSUL_URL}/v1/agent/check/pass/service:{sid}", timeout=3)
                if r.status_code != 200:
                    _ensure(sid)
            except requests.RequestException:
                pass
            time.sleep(every)

    threading.Thread(target=beat, daemon=True).start()


def deregister(sid: str) -> None:
    try:
        requests.put(f"{CONSUL_URL}/v1/agent/service/deregister/{sid}", timeout=3)
    except requests.RequestException:
        pass


def discover(name: str) -> tuple[str, int] | None:
    """A healthy instance of a service, by name (first passing one)."""
    try:
        r = requests.get(f"{CONSUL_URL}/v1/health/service/{name}", params={"passing": "true"}, timeout=3)
        r.raise_for_status()
        entries = r.json()
    except requests.RequestException:
        return None
    if not entries:
        return None
    svc = entries[0]["Service"]
    return svc["Address"] or entries[0]["Node"]["Address"], svc["Port"]


if __name__ == "__main__":
    # Used by the Django entrypoints:  python -m trace_common.consul register
    if len(sys.argv) > 1 and sys.argv[1] == "register":
        sid = register(os.environ["SERVICE_NAME"], int(os.environ["SERVICE_PORT"]), http_check=os.environ.get("HEALTH_PATH", "/health"))
        watch(sid)
