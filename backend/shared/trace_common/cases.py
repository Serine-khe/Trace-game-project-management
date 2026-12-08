"""Loads the case packages written by scripts/export-cases.ts."""
from __future__ import annotations

import json
import os
from functools import lru_cache
from pathlib import Path

CASE_DATA_DIR = Path(os.environ.get("CASE_DATA_DIR", "/app/case-data"))


@lru_cache(maxsize=None)
def all_cases() -> dict[str, dict]:
    cases = {}
    for path in sorted(CASE_DATA_DIR.glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        cases[data["id"]] = data
    return cases


def get_case(case_id: str) -> dict | None:
    return all_cases().get(case_id)
