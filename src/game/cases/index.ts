import type { CaseDefinition } from "@/game/types";
import { CASE_014 } from "./case014";

export const CASES: Record<string, CaseDefinition> = {
  [CASE_014.id]: CASE_014,
};

export function getCase(id: string): CaseDefinition {
  const c = CASES[id];
  if (!c) throw new Error(`Unknown case ${id}`);
  return c;
}

export const ACTIVE_CASE = CASE_014;
