import { localize, type Lang, type Localizable } from "@/game/i18n";
import type { CaseDefinition } from "@/game/types";
import { LEVEL_0 } from "./level0";
import { LEVEL_1 } from "./level1";
import { LEVEL_2 } from "./level2";
import { LEVEL_3 } from "./level3";
import { LEVEL_4 } from "./level4";
import { LEVEL_5 } from "./level5";
import { LEVEL_6 } from "./level6";

// Case 014 (The Missing Ledger) is kept in ./case014 for reference only; it was
// written for the earlier, more complex game and is not playable here.
const CASES: Record<string, Localizable<CaseDefinition>> = {
  "level-0": LEVEL_0,
  "level-1": LEVEL_1,
  "level-2": LEVEL_2,
  "level-3": LEVEL_3,
  "level-4": LEVEL_4,
  "level-5": LEVEL_5,
  "level-6": LEVEL_6,
};

const cache = new Map<string, CaseDefinition>();

export function getCase(id: string, lang: Lang): CaseDefinition {
  const raw = CASES[id];
  if (!raw) throw new Error(`Unknown case ${id}`);
  const key = `${id}:${lang}`;
  let c = cache.get(key);
  if (!c) {
    c = localize<CaseDefinition>(raw, lang);
    cache.set(key, c);
  }
  return c;
}

export const CASE_IDS = Object.keys(CASES);

/**
 * The case to play. Until there is a case selection screen, pick one with the
 * address: /?case=level-1. Unknown or missing values open level 0.
 * (The game renders only in the browser, so window is always defined here.)
 */
function pickCase(): string {
  try {
    const wanted = new URLSearchParams(window.location.search).get("case");
    if (wanted && wanted in CASES) return wanted;
  } catch {
    /* no window: fall back */
  }
  return "level-0";
}

export const ACTIVE_CASE_ID = pickCase();
