// Client-side stand-in for the SQLGlot validation step the Django backend will
// perform: one read-only statement (SELECT / WITH), comments allowed.

import { translate, type Lang } from "@/game/i18n";

export type ValidationResult = { ok: true; sql: string } | { ok: false; error: string; hint?: string };

const FORBIDDEN = /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|REPLACE|ATTACH|DETACH|PRAGMA|VACUUM|REINDEX|TRUNCATE)\b/i;

/** Remove comments and string literals so keyword checks ignore their contents. */
function skeleton(sql: string): string {
  let out = "";
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];
    if (ch === "-" && next === "-") {
      while (i < sql.length && sql[i] !== "\n") i++;
      out += " ";
    } else if (ch === "/" && next === "*") {
      i += 2;
      while (i < sql.length && !(sql[i] === "*" && sql[i + 1] === "/")) i++;
      i += 2;
      out += " ";
    } else if (ch === "'" || ch === '"') {
      const q = ch;
      i++;
      while (i < sql.length) {
        if (sql[i] === q && sql[i + 1] === q) i += 2;
        else if (sql[i] === q) break;
        else i++;
      }
      i++;
      out += q === "'" ? "''" : '"x"';
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

export function validateQuery(input: string, lang: Lang): ValidationResult {
  const sql = input.trim();
  const sk = skeleton(sql).trim();
  const empty = { ok: false as const, error: translate(lang, "errEmpty"), hint: translate(lang, "errEmptyHint") };
  if (!sk) return empty;

  const statements = sk.split(";").map((s) => s.trim()).filter(Boolean);
  if (statements.length === 0) return empty;
  if (statements.length > 1) return { ok: false, error: translate(lang, "errOne") };
  const first = statements[0].split(/\s+/)[0].toUpperCase();
  if ((first !== "SELECT" && first !== "WITH") || FORBIDDEN.test(statements[0])) {
    return { ok: false, error: translate(lang, "errReadOnly"), hint: translate(lang, "errEmptyHint") };
  }
  return { ok: true, sql };
}
