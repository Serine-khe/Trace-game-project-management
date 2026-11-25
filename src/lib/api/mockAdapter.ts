import { deriveClues, detectClues, type DerivedRule, type QueryRule } from "@/game/clueEngine";
import { getCase } from "@/game/cases";
import * as case014Rules from "@/game/cases/case014/rules";
import type { ConclusionResult, ConclusionSubmission, TableSchema } from "@/game/types";
import { createCaseDatabase, type SqlJsDatabase } from "./sqlite";
import type { InvestigationAPI, QueryResponse } from "./types";
import { validateQuery } from "./validate";

// ---------------------------------------------------------------------------
// MOCK adapter — runs real SQL against an in-browser SQLite database built
// from the case dataset. Nothing here talks to a server. Replace with
// HttpInvestigationAPI once the Django backend is available.
// ---------------------------------------------------------------------------

interface CaseRules {
  QUERY_RULES: QueryRule[];
  DERIVED_RULES: DerivedRule[];
  evaluateConclusion(sub: ConclusionSubmission, discovered: Set<string>): ConclusionResult;
}

const RULES: Record<string, CaseRules> = {
  "case-014": case014Rules,
};

const ROW_LIMIT = 500;
const dbs = new Map<string, Promise<SqlJsDatabase>>();

function getDb(caseId: string) {
  let p = dbs.get(caseId);
  if (!p) {
    p = createCaseDatabase(getCase(caseId).tables);
    p.catch(() => dbs.delete(caseId));
    dbs.set(caseId, p);
  }
  return p;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function friendlyError(raw: string, caseId: string): { error: string; hint?: string } {
  const tables = getCase(caseId).tables.map((t) => t.name).join(", ");
  const msg = raw.replace(/^Error:\s*/, "");
  if (/no such table/i.test(msg)) return { error: msg, hint: `Known tables: ${tables}.` };
  if (/no such column/i.test(msg)) return { error: msg, hint: "Check column names in the TABLES panel. Click a column to insert it." };
  if (/ambiguous column/i.test(msg)) return { error: msg, hint: "Prefix the column with its table or alias, e.g. a.person_id." };
  if (/syntax error/i.test(msg)) return { error: msg, hint: "Check commas, quotes and keyword order: SELECT … FROM … WHERE … ORDER BY …" };
  if (/incomplete input/i.test(msg)) return { error: "The query ends too early.", hint: "Did you forget a closing quote or parenthesis?" };
  return { error: msg };
}

export class MockInvestigationAPI implements InvestigationAPI {
  readonly mode = "mock" as const;

  async getSchema(caseId: string): Promise<TableSchema[]> {
    return getCase(caseId).tables.map(({ rows, ...t }) => ({ ...t, rowCount: rows.length }));
  }

  async runQuery(caseId: string, input: string): Promise<QueryResponse> {
    const v = validateQuery(input);
    if (!v.ok) return { ok: false, kind: "forbidden", error: v.error, hint: v.hint };

    let db: SqlJsDatabase;
    try {
      db = await getDb(caseId);
    } catch {
      return {
        ok: false,
        kind: "unavailable",
        error: "The records machine won't start (SQL engine failed to load).",
        hint: "Run `npm install` so public/vendor/sqljs is created, then reload.",
      };
    }

    const started = performance.now();
    try {
      const stmt = db.prepare(v.sql);
      const columns = stmt.getColumnNames();
      const rows = [];
      let truncated = false;
      while (stmt.step()) {
        if (rows.length >= ROW_LIMIT) {
          truncated = true;
          break;
        }
        rows.push(stmt.get());
      }
      stmt.free();
      const elapsedMs = performance.now() - started;
      // A touch of mechanical delay so the machine feels like a machine.
      await wait(140 + Math.random() * 160);

      const detection = detectClues({ columns, rows, sql: v.sql }, RULES[caseId]?.QUERY_RULES ?? []);
      return {
        ok: true,
        columns,
        rows,
        rowCount: rows.length,
        truncated,
        elapsedMs,
        discoveries: detection.clueIds,
        highlightRows: detection.highlightRows,
        noisy: detection.noisy,
        hints: detection.hints,
      };
    } catch (e) {
      const raw = e instanceof Error ? e.message : String(e);
      const kind = /syntax|incomplete/i.test(raw) ? "syntax" : "runtime";
      return { ok: false, kind, ...friendlyError(raw, caseId) };
    }
  }

  async deriveClues(caseId: string, discovered: string[]): Promise<string[]> {
    return deriveClues(new Set(discovered), RULES[caseId]?.DERIVED_RULES ?? []);
  }

  async submitConclusion(caseId: string, sub: ConclusionSubmission, discovered: string[]): Promise<ConclusionResult> {
    await wait(600);
    const rules = RULES[caseId];
    if (!rules) throw new Error(`No rules for ${caseId}`);
    return rules.evaluateConclusion(sub, new Set(discovered));
  }
}
