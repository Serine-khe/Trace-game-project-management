import type { CaseBadge } from "./types";

// ---------------------------------------------------------------------------
// Badges (level 6): each badge opens more tables. The player starts with the
// first one; a later badge opens when any of its `unlockedBy` clues is found.
// The same logic runs in the query worker (backend/services/query_worker).
// ---------------------------------------------------------------------------

/** Index of the highest badge the player holds, or -1 if the case has none. */
export function badgeIndex(badges: CaseBadge[] | undefined, discovered: Iterable<string>): number {
  if (!badges?.length) return -1;
  const have = new Set(discovered);
  let i = 0;
  badges.forEach((b, n) => {
    if (!b.unlockedBy?.length || b.unlockedBy.some((c) => have.has(c))) i = Math.max(i, n);
  });
  return i;
}

/** Locked table name -> the first badge that opens it. */
export function lockedTables(badges: CaseBadge[] | undefined, discovered: Iterable<string>): Map<string, string> {
  const locked = new Map<string, string>();
  const i = badgeIndex(badges, discovered);
  if (i < 0 || !badges) return locked;
  const open = new Set(badges[i].tables);
  for (const b of badges) for (const t of b.tables) if (!open.has(t) && !locked.has(t)) locked.set(t, b.id);
  return locked;
}

/** Tables named in a query (outside string literals), lower-case. */
export function tablesInSql(sql: string, names: Iterable<string>): string[] {
  const words = new Set(
    sql
      .replace(/'(?:[^']|'')*'/g, " ")
      .toLowerCase()
      .match(/[a-z_][a-z0-9_]*/g) ?? [],
  );
  return [...names].filter((n) => words.has(n.toLowerCase()));
}
