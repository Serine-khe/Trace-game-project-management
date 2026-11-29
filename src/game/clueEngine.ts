import type { LText } from "./i18n";
import type { CellValue } from "./types";

// ---------------------------------------------------------------------------
// Generic clue-recognition engine. A case supplies a list of rules; each rule
// inspects a query result (columns + rows) and decides whether the player has
// actually *seen* a specific fact. Rules are deliberately row-level: a fact is
// only recognised when the values that make it meaningful appear together in
// the same returned row (e.g. a person AND the incriminating timestamp).
// ---------------------------------------------------------------------------

export interface ResultSet {
  columns: string[];
  rows: CellValue[][];
  sql?: string;
}

export type CellPredicate = (cell: string, column: string) => boolean;

export interface QueryRule {
  clueId: string;
  /** Every predicate must be satisfied by some cell of the same row. */
  row: CellPredicate[];
  /**
   * If the result has more rows than this, the fact is "buried in noise" and
   * not recognised — the player must narrow the query to notice it.
   */
  maxRows?: number;
  /**
   * Context that must ALSO be visible in the row (e.g. which door). When the
   * main predicates match but this does not, the player gets `needs.hint`.
   */
  needs?: { pred: CellPredicate; hint: LText; /** Also satisfied if the query text matches (e.g. a WHERE filter). */ sql?: RegExp };
}

export interface DerivedRule {
  clueId: string;
  /** AND of OR-groups of clue ids. */
  requires: string[][];
}

export interface DetectionResult {
  clueIds: string[];
  /** Row indexes that support a recognised clue (for subtle highlighting). */
  highlightRows: number[];
  /** True when a clue was present but the result was too broad to notice it. */
  noisy: boolean;
  /** Nudges for results that are on the right track but missing context. */
  hints: LText[];
}

const norm = (v: CellValue): string => (v === null ? "\u0000NULL" : String(v));

// ---- predicate helpers --------------------------------------------------------

/** Cell identifies a person: their numeric id, or a short cell containing the name. */
export const person = (id: number, surname: string): CellPredicate => (cell) =>
  cell === String(id) || (cell.length <= 40 && cell.toLowerCase().includes(surname.toLowerCase()));

/** Cell contains the given substring (case-insensitive). */
export const contains = (text: string): CellPredicate => (cell) =>
  cell.toLowerCase().includes(text.toLowerCase());

/** Cell equals the text exactly (case-insensitive). */
export const equals = (text: string): CellPredicate => (cell) => cell.toLowerCase() === text.toLowerCase();

/** Cell is one of these texts (e.g. the same statement in both languages). */
export const oneOf = (...texts: string[]): CellPredicate => (cell) => texts.includes(cell);

/** Numeric cell approximately equal to n. */
export const approx = (n: number, tolerance = 0.01): CellPredicate => (cell) => {
  if (cell.trim() === "") return false;
  const v = Number(cell.replace(/[$,]/g, ""));
  return Number.isFinite(v) && Math.abs(v - n) <= tolerance;
};

/** Cell is NULL and lives in a column whose name contains `columnHint`. */
export const nullIn = (columnHint: string): CellPredicate => (cell, column) =>
  cell === "\u0000NULL" && column.toLowerCase().includes(columnHint.toLowerCase());

// ---- engine -------------------------------------------------------------------

export function detectClues(result: ResultSet, rules: QueryRule[]): DetectionResult {
  const clueIds = new Set<string>();
  const highlight = new Set<number>();
  const hints = new Set<LText>();
  let noisy = false;
  const rows = result.rows.map((r) => r.map(norm));
  const has = (cells: string[], pred: CellPredicate) => cells.some((c, ci) => pred(c, result.columns[ci] ?? ""));

  for (const rule of rules) {
    const matching: number[] = [];
    let partial = false;
    rows.forEach((cells, idx) => {
      if (!rule.row.every((pred) => has(cells, pred))) return;
      const satisfied = !rule.needs || has(cells, rule.needs.pred) || (!!rule.needs.sql && !!result.sql && rule.needs.sql.test(result.sql));
      if (!satisfied) partial = true;
      else matching.push(idx);
    });
    if (matching.length === 0) {
      if (partial && rule.needs && (rule.maxRows === undefined || rows.length <= rule.maxRows)) hints.add(rule.needs.hint);
      continue;
    }
    if (rule.maxRows !== undefined && rows.length > rule.maxRows) {
      noisy = true;
      continue;
    }
    clueIds.add(rule.clueId);
    matching.forEach((i) => highlight.add(i));
  }
  return { clueIds: [...clueIds], highlightRows: [...highlight].sort((a, b) => a - b), noisy, hints: [...hints] };
}

export function deriveClues(known: Set<string>, rules: DerivedRule[]): string[] {
  const out: string[] = [];
  let changed = true;
  const all = new Set(known);
  while (changed) {
    changed = false;
    for (const r of rules) {
      if (all.has(r.clueId)) continue;
      if (r.requires.every((group) => group.some((id) => all.has(id)))) {
        all.add(r.clueId);
        out.push(r.clueId);
        changed = true;
      }
    }
  }
  return out;
}
