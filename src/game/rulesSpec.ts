import {
  approx,
  contains,
  equals,
  nullIn,
  oneOf,
  person,
  type CellPredicate,
  type DerivedRule,
  type QueryRule,
} from "./clueEngine";
import type { LText } from "./i18n";
import type { ConclusionResult, ConclusionSubmission } from "./types";

// ---------------------------------------------------------------------------
// Case rules as plain data. One definition per level, read by two engines:
//   - this file (TypeScript), for the in-browser mock mode;
//   - backend/shared/trace_common/rules.py (Python), used by the query worker
//     and the game service. scripts/export-cases.ts writes these rules, with
//     the case tables, to backend/case-data/<case>.json.
// Keep both engines in step when adding a predicate kind.
// ---------------------------------------------------------------------------

export type PredSpec =
  | { person: [number, string] }
  | { contains: string }
  | { equals: string }
  | { oneOf: string[] }
  | { approx: number }
  | { nullIn: string };

export interface QueryRuleSpec {
  clueId: string;
  row: PredSpec[];
  maxRows?: number;
  /** Context that must also show: a cell, or (sql) a filter in the query text. */
  needs?: { pred: PredSpec; hint: LText; /** Regular expression source, case-insensitive. */ sql?: string };
}

export interface ConclusionRules {
  culprit: number;
  window: string;
  /** Each proof: any one of these clues proves it. */
  required: { anyOf: string[]; missing: LText }[];
  /** A bonus clue (not already used as a proof) gives a third star. */
  bonus: string[];
  /** Why a wrong suspect is wrong, by person id. */
  wrong: Record<number, LText>;
  wrongDefault: LText;
  wrongNudge: LText;
  windowWrong: LText;
  headlines: { wrong: LText; insufficient: LText; solved: LText };
  solvedFeedback: LText[];
}

export interface CaseRules {
  query: QueryRuleSpec[];
  derived: DerivedRule[];
  conclusion: ConclusionRules;
}

export function compilePred(p: PredSpec): CellPredicate {
  if ("person" in p) return person(p.person[0], p.person[1]);
  if ("contains" in p) return contains(p.contains);
  if ("equals" in p) return equals(p.equals);
  if ("oneOf" in p) return oneOf(...p.oneOf);
  if ("approx" in p) return approx(p.approx);
  return nullIn(p.nullIn);
}

export function compileRules(specs: QueryRuleSpec[]): QueryRule[] {
  return specs.map((s) => ({
    clueId: s.clueId,
    row: s.row.map(compilePred),
    maxRows: s.maxRows,
    needs: s.needs && { pred: compilePred(s.needs.pred), hint: s.needs.hint, sql: s.needs.sql ? new RegExp(s.needs.sql, "i") : undefined },
  }));
}

/** Grade an answer: the right person, the right time, and one clue for each proof. */
export function evaluateConclusion(rules: ConclusionRules, sub: ConclusionSubmission, discovered: Set<string>): ConclusionResult {
  // Players may only use clues they have found.
  const cited = new Set(sub.evidenceIds.filter((id) => discovered.has(id)));

  if (sub.suspectId !== rules.culprit) {
    return {
      verdict: "wrong_suspect",
      headline: rules.headlines.wrong,
      feedback: [rules.wrong[sub.suspectId] ?? rules.wrongDefault, rules.wrongNudge],
    };
  }

  const feedback: LText[] = [];
  if (sub.windowId !== rules.window) feedback.push(rules.windowWrong);
  for (const r of rules.required) if (!r.anyOf.some((id) => cited.has(id))) feedback.push(r.missing);
  if (feedback.length) return { verdict: "insufficient", headline: rules.headlines.insufficient, feedback };

  // 2 stars, +1 for a bonus clue, -1 if a hint gave a full query.
  const used = new Set<string>();
  for (const r of rules.required) used.add(r.anyOf.find((id) => cited.has(id))!);
  const bonus = rules.bonus.some((id) => cited.has(id) && !used.has(id));
  const stars = Math.min(3, Math.max(1, 2 + (bonus ? 1 : 0) - (sub.usedFullHint ? 1 : 0))) as 1 | 2 | 3;
  return { verdict: "solved", stars, headline: rules.headlines.solved, feedback: rules.solvedFeedback };
}
