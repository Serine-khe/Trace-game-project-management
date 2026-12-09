import type { Lang } from "@/game/i18n";
import type { CellValue, ConclusionResult, ConclusionSubmission, TableSchema } from "@/game/types";

// ---------------------------------------------------------------------------
// The contract between the game UI and whatever executes queries.
//
//   MockInvestigationAPI  — in-browser SQLite (sql.js) + local case rules
//   HttpInvestigationAPI  — Django REST Framework + SQLGlot + SQLite (future)
//
// UI components only ever talk to this interface.
// ---------------------------------------------------------------------------

export interface QuerySuccess {
  ok: true;
  columns: string[];
  rows: CellValue[][];
  rowCount: number;
  truncated: boolean;
  elapsedMs: number;
  /** Clue ids recognised in this result (may include already-known ones). */
  discoveries: string[];
  /** Row indexes supporting a discovery, for subtle highlighting. */
  highlightRows: number[];
  /** The result contained something important but was too broad to notice it. */
  noisy: boolean;
  /** Nudges when a result is on the right track but missing context. */
  hints?: string[];
}

export interface QueryFailure {
  ok: false;
  kind: "syntax" | "forbidden" | "runtime" | "unavailable";
  error: string;
  hint?: string;
}

export type QueryResponse = QuerySuccess | QueryFailure;

export interface InvestigationAPI {
  readonly mode: "mock" | "http";
  getSchema(caseId: string, lang: Lang): Promise<TableSchema[]>;
  /** `discovered` decides the badge in mock mode; the server uses its own record. */
  runQuery(caseId: string, sql: string, lang: Lang, discovered?: string[]): Promise<QueryResponse>;
  /** Clues that follow from combinations of already-discovered clues. */
  deriveClues(caseId: string, discovered: string[]): Promise<string[]>;
  submitConclusion(
    caseId: string,
    submission: ConclusionSubmission,
    discovered: string[],
  ): Promise<ConclusionResult>;
}
