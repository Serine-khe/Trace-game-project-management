import type { CellValue, TableDef } from "@/game/types";

// Minimal typings for the parts of sql.js we use (loaded from /public at runtime).
interface SqlJsStatement {
  getColumnNames(): string[];
  step(): boolean;
  get(): CellValue[];
  run(values?: CellValue[]): void;
  free(): void;
}
export interface SqlJsDatabase {
  prepare(sql: string): SqlJsStatement;
  exec(sql: string): unknown;
  run(sql: string): void;
}
interface SqlJsStatic {
  Database: new () => SqlJsDatabase;
}
declare global {
  interface Window {
    initSqlJs?: (config: { locateFile: (file: string) => string }) => Promise<SqlJsStatic>;
  }
}

const BASE = "/vendor/sqljs/";
let sqlPromise: Promise<SqlJsStatic> | null = null;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[data-src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.dataset.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.appendChild(s);
  });
}

function loadSqlJs(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = (async () => {
      await loadScript(`${BASE}sql-wasm.js`);
      if (!window.initSqlJs) throw new Error("sql.js failed to initialise");
      return window.initSqlJs({ locateFile: (f) => `${BASE}${f}` });
    })();
    sqlPromise.catch(() => {
      sqlPromise = null;
    });
  }
  return sqlPromise;
}

/** Build a fresh in-memory database seeded with the case tables, read-only. */
export async function createCaseDatabase(tables: TableDef[]): Promise<SqlJsDatabase> {
  const SQL = await loadSqlJs();
  const db = new SQL.Database();
  for (const t of tables) {
    const cols = t.columns
      .map((c) => {
        let def = `"${c.name}" ${c.type}`;
        if (c.key === "PK") def += " PRIMARY KEY";
        if (c.key === "FK" && c.references) {
          const [rt, rc] = c.references.split(".");
          def += ` REFERENCES "${rt}"("${rc}")`;
        }
        return def;
      })
      .join(", ");
    db.run(`CREATE TABLE "${t.name}" (${cols});`);
    const placeholders = t.columns.map(() => "?").join(", ");
    const stmt = db.prepare(`INSERT INTO "${t.name}" VALUES (${placeholders});`);
    for (const row of t.rows) stmt.run(row);
    stmt.free();
  }
  db.run("PRAGMA query_only = ON;");
  return db;
}
