import { getCase } from "@/game/cases";
import { translate, tx, type Lang, type LText, type UIKey } from "@/game/i18n";
import type { CellValue, ConclusionResult, ConclusionSubmission, TableSchema } from "@/game/types";
import { authFetch } from "@/lib/auth";
import type { InvestigationAPI, QueryResponse } from "./types";

// ---------------------------------------------------------------------------
// HTTP adapter: the real backend, through Traefik.
//   POST /api/game/cases/<id>/query       {sql, lang}               (game-service -> RabbitMQ -> query-worker)
//   POST /api/game/cases/<id>/derive      {discovered}
//   POST /api/game/cases/<id>/conclusion  {submission, discovered}
// Errors come back as message codes, shown here in the player's language.
// Enabled when NEXT_PUBLIC_TRACE_API_URL is set (e.g. /api).
// ---------------------------------------------------------------------------

interface WireSuccess {
  ok: true;
  columns: string[];
  rows: CellValue[][];
  rowCount: number;
  truncated: boolean;
  elapsedMs: number;
  discoveries: string[];
  highlightRows: number[];
  noisy: boolean;
  hints?: LText[];
}

interface WireFailure {
  ok: false;
  kind: "syntax" | "forbidden" | "runtime" | "unavailable";
  code?: string;
  hintCode?: string | null;
  vars?: Record<string, string>;
}

const isKey = (k: string | null | undefined): k is UIKey => Boolean(k);

export class HttpInvestigationAPI implements InvestigationAPI {
  readonly mode = "http" as const;
  constructor(private readonly base: string) {}

  private async request<T>(path: string, body: unknown): Promise<T> {
    const res = await authFetch(`/game${path}`, { method: "POST", body: JSON.stringify(body) });
    if (!res.ok && res.status !== 400 && res.status !== 503) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  }

  /** Table names and columns are part of the case the browser already has (no rows needed). */
  async getSchema(caseId: string, lang: Lang): Promise<TableSchema[]> {
    return getCase(caseId, lang).tables.map(({ rows, ...t }) => ({ ...t, rowCount: rows.length }));
  }

  async runQuery(caseId: string, sql: string, lang: Lang): Promise<QueryResponse> {
    let wire: WireSuccess | WireFailure;
    try {
      wire = await this.request<WireSuccess | WireFailure>(`/cases/${caseId}/query`, { sql, lang });
    } catch {
      return { ok: false, kind: "unavailable", error: translate(lang, "errServer") };
    }
    if (wire.ok) return { ...wire, hints: (wire.hints ?? []).map((h) => tx(h, lang)) };
    const code = (wire.code ?? "errOther") as UIKey;
    return {
      ok: false,
      kind: wire.kind,
      error: translate(lang, code, wire.vars),
      hint: isKey(wire.hintCode) ? translate(lang, wire.hintCode as UIKey, wire.vars) : undefined,
    };
  }

  async deriveClues(caseId: string, discovered: string[]) {
    try {
      const r = await this.request<{ clues: string[] }>(`/cases/${caseId}/derive`, { discovered });
      return r.clues ?? [];
    } catch {
      return [];
    }
  }

  submitConclusion(caseId: string, submission: ConclusionSubmission, discovered: string[]) {
    return this.request<ConclusionResult>(`/cases/${caseId}/conclusion`, { submission, discovered });
  }
}
