import type { Lang } from "@/game/i18n";
import type { ConclusionResult, ConclusionSubmission, TableSchema } from "@/game/types";
import type { InvestigationAPI, QueryResponse } from "./types";

// ---------------------------------------------------------------------------
// HTTP adapter for the planned Django REST Framework backend (SQLGlot for
// parsing/validation, SQLite for execution, clue rules server-side).
//
// Expected endpoints (all JSON):
//   GET  {base}/cases/{caseId}/schema/?lang= -> TableSchema[]
//   POST {base}/cases/{caseId}/query/        {sql, lang}           -> QueryResponse
//   POST {base}/cases/{caseId}/derive/       {discovered}          -> {clues: string[]}
//   POST {base}/cases/{caseId}/conclusion/   {submission, discovered} -> ConclusionResult
//
// Enable by setting NEXT_PUBLIC_TRACE_API_URL (e.g. http://localhost:8000/api).
// ---------------------------------------------------------------------------

export class HttpInvestigationAPI implements InvestigationAPI {
  readonly mode = "http" as const;
  constructor(private readonly base: string) {}

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.base}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
      credentials: "include",
    });
    if (!res.ok && res.status !== 400) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  }

  getSchema(caseId: string, lang: Lang) {
    return this.request<TableSchema[]>(`/cases/${caseId}/schema/?lang=${lang}`);
  }

  async runQuery(caseId: string, sql: string, lang: Lang): Promise<QueryResponse> {
    try {
      return await this.request<QueryResponse>(`/cases/${caseId}/query/`, {
        method: "POST",
        body: JSON.stringify({ sql, lang }),
      });
    } catch (e) {
      return { ok: false, kind: "unavailable", error: `Records server unreachable (${(e as Error).message}).` };
    }
  }

  async deriveClues(caseId: string, discovered: string[]) {
    const r = await this.request<{ clues: string[] }>(`/cases/${caseId}/derive/`, {
      method: "POST",
      body: JSON.stringify({ discovered }),
    });
    return r.clues;
  }

  submitConclusion(caseId: string, submission: ConclusionSubmission, discovered: string[]) {
    return this.request<ConclusionResult>(`/cases/${caseId}/conclusion/`, {
      method: "POST",
      body: JSON.stringify({ submission, discovered }),
    });
  }
}
