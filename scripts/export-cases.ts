// Writes each case's tables (in every language) and its rules to
// backend/case-data/<case>.json, the only case data the backend reads.
// Run after changing a case:  npx tsx scripts/export-cases.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CASE_IDS, getCase } from "@/game/cases";
import { CASE_RULES } from "@/game/cases/rules";
import { LANGS } from "@/game/i18n";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "backend", "case-data");
mkdirSync(out, { recursive: true });

for (const id of CASE_IDS) {
  const rules = CASE_RULES[id];
  if (!rules) throw new Error(`${id}: no rules in src/game/cases/rules.ts`);
  const en = getCase(id, "en");
  const data = {
    id,
    number: en.number,
    title: Object.fromEntries(LANGS.map((l) => [l, getCase(id, l).title])),
    persons: en.persons.map((p) => p.id),
    clues: en.clues.map((c) => c.id),
    tables: Object.fromEntries(
      LANGS.map((l) => [
        l,
        getCase(id, l).tables.map((t) => ({
          name: t.name,
          columns: t.columns.map((c) => ({ name: c.name, type: c.type, key: c.key ?? null })),
          rows: t.rows,
        })),
      ]),
    ),
    badges: en.badges ?? null,
    rules,
  };
  writeFileSync(join(out, `${id}.json`), JSON.stringify(data, null, 2) + "\n");
  const rows = data.tables.en.reduce((n, t) => n + t.rows.length, 0);
  console.log(`${id}: ${data.tables.en.length} tables, ${rows} rows, ${rules.query.length} query rules -> backend/case-data/${id}.json`);
}
