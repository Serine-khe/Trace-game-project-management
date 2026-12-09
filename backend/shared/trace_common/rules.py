"""Clue recognition and answer grading, from the case rules in case-data/*.json.

Python twin of src/game/clueEngine.ts + src/game/rulesSpec.ts. The rules are
plain data written by scripts/export-cases.ts, so one definition per level
drives both engines. Keep the two in step when adding a predicate kind.
"""
from __future__ import annotations

import json
import math
import re
from typing import Any

NULL = "\u0000NULL"


def norm(value: Any) -> str:
    """A cell as text, the way JavaScript's String() writes it."""
    if value is None:
        return NULL
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value)


def _number(cell: str) -> float | None:
    text = cell.replace("$", "").replace(",", "").strip()
    if not text:
        return None
    try:
        v = float(text)
    except ValueError:
        return None
    return v if math.isfinite(v) else None


def matches(pred: dict, cell: str, column: str) -> bool:
    """Does one cell satisfy one predicate? (see PredSpec in rulesSpec.ts)"""
    if "person" in pred:
        pid, name = pred["person"]
        return cell == str(pid) or (len(cell) <= 40 and name.lower() in cell.lower())
    if "contains" in pred:
        return pred["contains"].lower() in cell.lower()
    if "equals" in pred:
        return cell.lower() == pred["equals"].lower()
    if "oneOf" in pred:
        return cell in pred["oneOf"]
    if "approx" in pred:
        v = _number(cell)
        return v is not None and abs(v - pred["approx"]) <= 0.01
    if "nullIn" in pred:
        return cell == NULL and pred["nullIn"].lower() in column.lower()
    raise ValueError(f"unknown predicate {pred}")


def detect_clues(columns: list[str], rows: list[list[Any]], sql: str, rules: list[dict]) -> dict:
    """Which facts does this query result show? Row-level: the values that make
    a fact meaningful must appear together in one returned row."""
    clue_ids: list[str] = []
    highlight: set[int] = set()
    hints: dict[str, Any] = {}
    noisy = False
    text_rows = [[norm(v) for v in row] for row in rows]

    def has(cells: list[str], pred: dict) -> bool:
        return any(matches(pred, c, columns[i] if i < len(columns) else "") for i, c in enumerate(cells))

    for rule in rules:
        matching: list[int] = []
        partial = False
        needs = rule.get("needs")
        for idx, cells in enumerate(text_rows):
            if not all(has(cells, p) for p in rule["row"]):
                continue
            satisfied = (
                not needs
                or has(cells, needs["pred"])
                or bool(needs.get("sql") and sql and re.search(needs["sql"], sql, re.IGNORECASE))
            )
            if satisfied:
                matching.append(idx)
            else:
                partial = True
        max_rows = rule.get("maxRows")
        if not matching:
            if partial and needs and (max_rows is None or len(text_rows) <= max_rows):
                hints[json.dumps(needs["hint"], sort_keys=True)] = needs["hint"]
            continue
        if max_rows is not None and len(text_rows) > max_rows:
            noisy = True
            continue
        if rule["clueId"] not in clue_ids:
            clue_ids.append(rule["clueId"])
        highlight.update(matching)
    return {"clueIds": clue_ids, "highlightRows": sorted(highlight), "noisy": noisy, "hints": list(hints.values())}


def derive_clues(known: set[str], rules: list[dict]) -> list[str]:
    """Clues that follow from clues already found (AND of OR-groups)."""
    found = set(known)
    out: list[str] = []
    changed = True
    while changed:
        changed = False
        for r in rules:
            if r["clueId"] in found:
                continue
            if all(any(i in found for i in group) for group in r["requires"]):
                found.add(r["clueId"])
                out.append(r["clueId"])
                changed = True
    return out


def evaluate_conclusion(rules: dict, submission: dict, discovered: set[str]) -> dict:
    """Grade an answer: the right person, the right time, one clue for each proof."""
    cited = {i for i in submission.get("evidenceIds", []) if i in discovered}

    if submission.get("suspectId") != rules["culprit"]:
        why = rules["wrong"].get(str(submission.get("suspectId")), rules["wrongDefault"])
        return {"verdict": "wrong_suspect", "headline": rules["headlines"]["wrong"], "feedback": [why, rules["wrongNudge"]]}

    feedback = []
    if submission.get("windowId") != rules["window"]:
        feedback.append(rules["windowWrong"])
    for r in rules["required"]:
        if not any(i in cited for i in r["anyOf"]):
            feedback.append(r["missing"])
    if feedback:
        return {"verdict": "insufficient", "headline": rules["headlines"]["insufficient"], "feedback": feedback}

    # 2 stars, +1 for a bonus clue, -1 if a hint gave a full query.
    used = {next(i for i in r["anyOf"] if i in cited) for r in rules["required"]}
    bonus = any(i in cited and i not in used for i in rules["bonus"])
    stars = min(3, max(1, 2 + (1 if bonus else 0) - (1 if submission.get("usedFullHint") else 0)))
    return {"verdict": "solved", "stars": stars, "headline": rules["headlines"]["solved"], "feedback": rules["solvedFeedback"]}


def query_clue_ids(rules: dict) -> set[str]:
    """Clues that only a query can reveal (players cannot just claim them)."""
    return {r["clueId"] for r in rules["query"]}


# ---- badges (level 6) -------------------------------------------------------
# Same logic as src/game/badges.ts.

def badge_index(badges: list[dict] | None, discovered) -> int:
    if not badges:
        return -1
    have = set(discovered)
    best = 0
    for n, b in enumerate(badges):
        if not b.get("unlockedBy") or any(c in have for c in b["unlockedBy"]):
            best = max(best, n)
    return best


def badge_access(badges: list[dict] | None, discovered) -> dict | None:
    """{"badge": held badge, "locked": {table: badge that opens it}} or None."""
    i = badge_index(badges, discovered)
    if i < 0:
        return None
    open_ = set(badges[i]["tables"])
    locked: dict[str, str] = {}
    for b in badges:
        for t in b["tables"]:
            if t not in open_ and t not in locked:
                locked[t] = b["id"]
    return {"badge": badges[i]["id"], "locked": locked}
