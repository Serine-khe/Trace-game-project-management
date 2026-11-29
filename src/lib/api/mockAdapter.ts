import { deriveClues, detectClues, type DerivedRule, type QueryRule } from "@/game/clueEngine";
import { getCase } from "@/game/cases";
import * as level0Rules from "@/game/cases/level0/rules";
import * as level1Rules from "@/game/cases/level1/rules";
import { translate, tx, type Lang, type UIKey } from "@/game/i18n";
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
  "level-0": level0Rules,
  "level-1": level1Rules,
};

const ROW_LIMIT = 500;
const dbs = new Map<string, Promise<SqlJsDatabase>>();

function getDb(caseId: string, lang: Lang) {
  const key = `${caseId}:${lang}`;
  let p = dbs.get(key);
  if (!p) {
    p = createCaseDatabase(getCase(caseId, lang).tables);
    p.catch(() => dbs.delete(key));
    dbs.set(key, p);
  }
  return p;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function friendlyError(raw: string, caseId: string, lang: Lang): { error: string; hint?: string } {
  const t = (k: UIKey, vars?: Record<string, string>) => translate(lang, k, vars);
  const list = getCase(caseId, lang).tables.map((x) => x.name).join(", ");
  const msg = raw.replace(/^Error:\s*/, "");
  const after = msg.split(":").slice(1).join(":").trim();
  if (/no such table/i.test(msg)) return { error: t("errTable", { x: after }), hint: t("errTableHint", { list }) };
  if (/no such column/i.test(msg)) return { error: t("errColumn", { x: after }), hint: t("errColumnHint") };
  if (/ambiguous column/i.test(msg)) return { error: t("errAmbiguous"), hint: t("errAmbiguousHint") };
  if (/incomplete input|unrecognized token/i.test(msg)) return { error: t("errIncomplete"), hint: t("errIncompleteHint") };
  const near = msg.match(/near "([^"]*)"/);
  if (/syntax error/i.test(msg)) return { error: t("errSyntax", { x: near?.[1] ?? "?" }), hint: t("errSyntaxHint") };
  return { error: t("errOther", { x: msg }) };
}

export class MockInvestigationAPI implements InvestigationAPI {
  readonly mode = "mock" as const;

  async getSchema(caseId: string, lang: Lang): Promise<TableSchema[]> {
    return getCase(caseId, lang).tables.map(({ rows, ...t }) => ({ ...t, rowCount: rows.length }));
  }

  async runQuery(caseId: string, input: string, lang: Lang): Promise<QueryResponse> {
    const v = validateQuery(input, lang);
    if (!v.ok) return { ok: false, kind: "forbidden", error: v.error, hint: v.hint };

    let db: SqlJsDatabase;
    try {
      db = await getDb(caseId, lang);
    } catch {
      return {
        ok: false,
        kind: "unavailable",
        error: translate(lang, "errEngine"),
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
        hints: detection.hints.map((h) => tx(h, lang)),
      };
    } catch (e) {
      const raw = e instanceof Error ? e.message : String(e);
      const kind = /syntax|incomplete/i.test(raw) ? "syntax" : "runtime";
      return { ok: false, kind, ...friendlyError(raw, caseId, lang) };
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
