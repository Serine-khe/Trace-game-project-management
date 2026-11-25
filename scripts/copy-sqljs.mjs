// Copies the sql.js WebAssembly build into /public so the mock query engine
// can load it at runtime without any bundler configuration.
import { copyFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "node_modules", "sql.js", "dist");
const dest = join(root, "public", "vendor", "sqljs");

if (!existsSync(src)) {
  console.warn("[copy-sqljs] sql.js not installed yet; skipping.");
  process.exit(0);
}
mkdirSync(dest, { recursive: true });
for (const file of ["sql-wasm.js", "sql-wasm.wasm"]) {
  copyFileSync(join(src, file), join(dest, file));
}
console.log("[copy-sqljs] sql.js copied to public/vendor/sqljs");
