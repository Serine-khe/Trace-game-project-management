import type { CaseRules } from "@/game/rulesSpec";
import { RULES as LEVEL_0 } from "./level0/rules";
import { RULES as LEVEL_1 } from "./level1/rules";
import { RULES as LEVEL_2 } from "./level2/rules";
import { RULES as LEVEL_3 } from "./level3/rules";
import { RULES as LEVEL_4 } from "./level4/rules";
import { RULES as LEVEL_5 } from "./level5/rules";
import { RULES as LEVEL_6 } from "./level6/rules";

// The rules (and so the solutions) of every case. In "http" mode the browser
// never needs these: the backend grades answers. They are used by the mock
// adapter and by scripts/export-cases.ts, which ships them to the backend.
export const CASE_RULES: Record<string, CaseRules> = {
  "level-0": LEVEL_0,
  "level-1": LEVEL_1,
  "level-2": LEVEL_2,
  "level-3": LEVEL_3,
  "level-4": LEVEL_4,
  "level-5": LEVEL_5,
  "level-6": LEVEL_6,
};
