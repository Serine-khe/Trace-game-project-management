// Client-side stand-in for the SQLGlot validation step the Django backend will
// perform: one read-only statement (SELECT / WITH), comments allowed.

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

export function validateQuery(input: string): ValidationResult {
  const sql = input.trim();
  const sk = skeleton(sql).trim();
  if (!sk) return { ok: false, error: "The terminal is waiting for a query.", hint: "Try: SELECT * FROM persons;" };

  const statements = sk.split(";").map((s) => s.trim()).filter(Boolean);
  if (statements.length > 1) {
    return { ok: false, error: "One query at a time, detective.", hint: "Run each statement separately." };
  }
  const first = statements[0].split(/\s+/)[0].toUpperCase();
  if (first !== "SELECT" && first !== "WITH") {
    return {
      ok: false,
      error: `${first} is not permitted. The records system is read-only.`,
      hint: "Investigations start with SELECT.",
    };
  }
  const bad = statements[0].match(FORBIDDEN);
  if (bad) return { ok: false, error: `${bad[1].toUpperCase()} is not permitted. The records system is read-only.` };
  return { ok: true, sql };
}
