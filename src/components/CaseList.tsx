"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/game/GameContext";
import { CASE_IDS, getCase } from "@/game/cases";
import { authFetch, backendMode, currentUser } from "@/lib/auth";
import { sfx } from "@/lib/sfx";

// The case list on the first screen. Solved cases get a check and their stars:
// from the server in backend mode (only the cases the teacher has published),
// from this browser's saved games otherwise.
// Levels open one after the other: the first is always open, each next one
// opens when the one before is solved, and solved ones stay open. The game
// server enforces the same rule (game/views.py, _locked); teachers open all.

interface Row {
  id: string;
  solved: boolean;
  stars: number;
  locked?: boolean;
}

/** Each case opens once the case before it in the list is solved. */
function withLocks(rows: Row[], allOpen: boolean): Row[] {
  return rows.map((r, i) => ({ ...r, locked: !allOpen && i > 0 && !rows[i - 1].solved }));
}

/** The case to send a player to when they ask for a locked one: the furthest open one. */
export function furthestOpen(rows: Row[]): string | undefined {
  return [...rows].reverse().find((r) => !r.locked)?.id;
}

function localRows(): Row[] {
  return CASE_IDS.map((id) => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(`trace:${id}:v1`) ?? "null");
      return { id, solved: !!saved?.solved, stars: saved?.lastConclusion?.stars ?? 0 };
    } catch {
      return { id, solved: false, stars: 0 };
    }
  });
}

type ApiList<T> = T[] | { results: T[] };
const items = <T,>(v: ApiList<T>): T[] => (Array.isArray(v) ? v : v.results);

async function serverRows(): Promise<Row[] | null> {
  try {
    const [cases, progress] = await Promise.all([authFetch("/game/cases"), authFetch("/game/progress")]);
    if (!cases.ok || !progress.ok) return null;
    const open = new Set(items<{ case_id: string; published: boolean }>(await cases.json()).filter((c) => c.published).map((c) => c.case_id));
    const done = new Map(items<{ case_id: string; solved: boolean; best_stars: number }>(await progress.json()).map((p) => [p.case_id, p]));
    const rows = CASE_IDS.filter((id) => open.has(id)).map((id) => ({ id, solved: !!done.get(id)?.solved, stars: done.get(id)?.best_stars ?? 0 }));
    return withLocks(rows, currentUser()?.role === "teacher");
  } catch {
    return null;
  }
}

/** The cases with their solved / locked state; null until known. */
export function useCaseRows(): Row[] | null {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    let alive = true;
    if (backendMode) void serverRows().then((r) => alive && setRows(r ?? withLocks(localRows(), false)));
    else setRows(withLocks(localRows(), false));
    return () => {
      alive = false;
    };
  }, []);
  return rows;
}

/** Sends the player away from a locked case (e.g. typed in the address bar). */
export function CaseGate() {
  const { caseDef } = useGame();
  const rows = useCaseRows();
  useEffect(() => {
    const here = rows?.find((r) => r.id === caseDef.id);
    const target = rows && furthestOpen(rows);
    if (here?.locked && target && target !== caseDef.id) window.location.replace(`?case=${target}`);
  }, [rows, caseDef.id]);
  return null;
}

export function CaseList() {
  const { caseDef, lang, t } = useGame();
  const rows = useCaseRows();

  const open = (id: string, locked?: boolean) => {
    if (id === caseDef.id || locked) return;
    sfx.paper();
    window.location.search = `?case=${id}`;
  };

  if (!rows) return null;
  return (
    <nav className="case-list" aria-label={t("cases")}>
      <div className="case-list__title">{t("cases")}</div>
      <ol>
        {rows.map((r) => {
          const c = getCase(r.id, lang);
          const here = r.id === caseDef.id;
          return (
            <li key={r.id}>
              <button
                type="button"
                className={`case-list__item ${here ? "is-here" : ""} ${r.locked ? "is-locked" : ""}`}
                aria-current={here || undefined}
                disabled={r.locked && !here}
                title={r.locked ? t("caseLocked") : undefined}
                onClick={() => open(r.id, r.locked)}
              >
                <span className="case-list__no">{c.number}</span>
                <span className="case-list__name">{c.title}</span>
                <span className="case-list__done" aria-label={r.solved ? t("caseSolved", { n: r.stars }) : undefined}>
                  {r.solved ? `✓ ${"★".repeat(r.stars)}` : r.locked ? "🔒" : ""}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
