"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "@/game/GameContext";
import { api, type QueryResponse } from "@/lib/api";
import { sfx } from "@/lib/sfx";
import type { TableSchema } from "@/game/types";
import { SqlEditor, type SqlEditorHandle } from "./SqlEditor";
import { QueryResults } from "./QueryResults";

type RightTab = "history" | "evidence" | "tips";

interface Outcome {
  response: QueryResponse;
  newClues: string[];
  queryNo: number;
}

const STARTERS = [
  { label: "Everyone on file", sql: "SELECT * FROM persons;" },
  {
    label: "Saturday night at the door",
    sql: "SELECT person_id, timestamp\nFROM access_logs\nWHERE timestamp BETWEEN '1952-06-14 20:00:00'\n                    AND '1952-06-14 23:00:00';",
  },
  { label: "Who said what", sql: "SELECT statement_id, person_id, claimed_location, claimed_from, claimed_to\nFROM witness_statements;" },
];

// Survives the terminal window being closed or the player stepping back to the desk.
let lastOutcome: Outcome | null = null;

export function SQLTerminal() {
  const { caseDef, state, dispatch, discover, clueById, openOverlay } = useGame();
  const [schema, setSchema] = useState<TableSchema[] | null>(null);
  const [expanded, setExpanded] = useState<string | null>("access_logs");
  const [running, setRunning] = useState(false);
  const [outcome, setOutcomeState] = useState<Outcome | null>(lastOutcome);
  const [tab, setTab] = useState<RightTab>("history");
  const editor = useRef<SqlEditorHandle>(null);
  const draftTimer = useRef<number | undefined>(undefined);
  const latestDraft = useRef<string | null>(null);
  const runningRef = useRef(false);

  const setOutcome = (o: Outcome) => {
    lastOutcome = o;
    setOutcomeState(o);
  };

  // Flush any pending draft when the terminal unmounts.
  useEffect(
    () => () => {
      window.clearTimeout(draftTimer.current);
      if (latestDraft.current !== null) dispatch({ type: "SET_DRAFT", sql: latestDraft.current });
    },
    [dispatch],
  );

  useEffect(() => {
    let alive = true;
    api.getSchema(caseDef.id).then((s) => alive && setSchema(s));
    return () => {
      alive = false;
    };
  }, [caseDef.id]);

  // External requests to load SQL into the editor (e.g. "Query this table").
  const injectNonce = state.terminalInject?.nonce;
  useEffect(() => {
    if (state.terminalInject && editor.current) editor.current.setValue(state.terminalInject.sql);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [injectNonce, schema]);

  const completionSchema = useMemo(
    () => Object.fromEntries((schema ?? []).map((t) => [t.name, t.columns.map((c) => c.name)])),
    [schema],
  );

  const onChange = useCallback(
    (v: string) => {
      latestDraft.current = v;
      window.clearTimeout(draftTimer.current);
      draftTimer.current = window.setTimeout(() => {
        latestDraft.current = null;
        dispatch({ type: "SET_DRAFT", sql: v });
      }, 400);
    },
    [dispatch],
  );

  const run = useCallback(async () => {
    const sql = editor.current?.getValue() ?? "";
    if (runningRef.current) return;
    runningRef.current = true;
    setRunning(true);
    sfx.key();
    const queryNo = (state.history[0]?.id ?? 0) + 1;
    const response = await api.runQuery(caseDef.id, sql);
    let newClues: string[] = [];
    if (response.ok) {
      newClues = await discover(response.discoveries, `query:${queryNo}`);
      dispatch({ type: "ADD_HISTORY", entry: { sql, ok: true, rowCount: response.rowCount, found: newClues.length } });
    } else {
      sfx.error();
      dispatch({ type: "ADD_HISTORY", entry: { sql, ok: false, error: response.error } });
    }
    setOutcome({ response, newClues, queryNo });
    runningRef.current = false;
    setRunning(false);
  }, [caseDef.id, discover, dispatch, state.history]);

  const loadSql = (sql: string) => {
    sfx.click();
    editor.current?.setValue(sql);
  };

  const r = outcome?.response;
  const discoveredList = Object.keys(state.discovered)
    .map((id) => clueById(id))
    .filter(Boolean);

  // ---- status line ----
  let status: { cls: string; text: React.ReactNode } = {
    cls: "",
    text: <span className="os-dim">READY · Ctrl+Enter runs the query · read-only access</span>,
  };
  if (running) status = { cls: "", text: <span>QUERYING THE RECORDS<span className="blink">_</span></span> };
  else if (r && !r.ok) {
    status = {
      cls: "term__status--error",
      text: (
        <span>
          ✕ {r.error}
          {r.hint && <span className="opacity-80"> · {r.hint}</span>}
        </span>
      ),
    };
  } else if (r && r.ok) {
    const base = `${r.rowCount} row${r.rowCount === 1 ? "" : "s"}${r.truncated ? " (truncated)" : ""} · ${r.elapsedMs.toFixed(1)} ms`;
    if (outcome!.newClues.length) {
      status = {
        cls: "term__status--found",
        text: (
          <span>
            {base} · <strong className="os-bright">◆ NEW EVIDENCE LOGGED:</strong>{" "}
            {outcome!.newClues.map((id) => clueById(id)?.title).join(" · ")}
          </span>
        ),
      };
    } else if (r.hints?.length) {
      status = {
        cls: "",
        text: (
          <span>
            {base} · <span className="os-bright">{r.hints[0]}</span>
          </span>
        ),
      };
    } else if (r.noisy) {
      status = {
        cls: "",
        text: (
          <span>
            {base} · <span className="os-bright">Too much to take in at once.</span> Narrow it down with WHERE, or pick fewer columns.
          </span>
        ),
      };
    } else if (r.rowCount === 0) {
      status = {
        cls: "",
        text: (
          <span>
            {base} · No records match. Text values are exact and case-sensitive, e.g. location = &apos;RECORDS ROOM&apos;.
          </span>
        ),
      };
    } else {
      status = { cls: "", text: <span>{base}</span> };
    }
  }

  return (
    <div className="term">
      {/* ---- schema browser ---- */}
      <aside className="term__side" aria-label="Database tables">
        <div className="term__panel-title">TABLES</div>
        <div className="os-scroll flex-1">
          {!schema && <div className="p-3 os-dim">Reading catalogue…</div>}
          {schema?.map((t) => (
            <div key={t.name}>
              <button
                type="button"
                className="tree-table"
                aria-expanded={expanded === t.name}
                onClick={() => setExpanded(expanded === t.name ? null : t.name)}
              >
                <span>
                  {expanded === t.name ? "▾" : "▸"} {t.name}
                </span>
                <span className="os-dim">{t.rowCount}</span>
              </button>
              {expanded === t.name && (
                <div className="pb-2">
                  {t.columns.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className="tree-col"
                      title={[c.type, c.key, c.references && `→ ${c.references}`, c.note].filter(Boolean).join(" · ")}
                      onClick={() => editor.current?.insert(c.name)}
                    >
                      <span>
                        {c.key === "PK" ? "⚿ " : c.key === "FK" ? "↗ " : "  "}
                        {c.name}
                      </span>
                      <span className="os-dim">{c.type}</span>
                    </button>
                  ))}
                  <div className="px-3 pt-1 text-[11px] os-dim leading-snug">{t.description}</div>
                  <button
                    type="button"
                    className="os-btn mx-3 mt-2"
                    onClick={() => loadSql(`SELECT *\nFROM ${t.name}\nLIMIT 10;`)}
                  >
                    Preview rows
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="p-2 text-[11px] os-dim border-t border-[rgba(242,180,90,0.2)]">Click a column to insert it. Hover for type &amp; notes.</div>
      </aside>

      {/* ---- editor + results ---- */}
      <section className="term__main">
        <div className="term__toolbar">
          <button type="button" className="os-btn os-btn--primary" onClick={() => void run()} disabled={running} title="Run query (Ctrl+Enter)">
            ▶ RUN QUERY
          </button>
          <button type="button" className="os-btn" onClick={() => loadSql("")}>
            CLEAR
          </button>
          <span className="flex-1" />
          <span className="text-[11.5px] os-dim hidden sm:inline">CASE {caseDef.number} · SQLITE DIALECT</span>
        </div>
        <div className="term__editor">
          {schema ? (
            <SqlEditor ref={editor} initialValue={state.terminalDraft} schema={completionSchema} onChange={onChange} onRun={() => void run()} />
          ) : (
            <div className="p-3 os-dim">Warming up the tubes…</div>
          )}
        </div>
        <div className={`term__status ${status.cls}`} role="status" aria-live="polite">
          {status.text}
        </div>
        <div className="term__results os-scroll">
          {r && r.ok ? (
            <QueryResults columns={r.columns} rows={r.rows} highlightRows={r.highlightRows} />
          ) : r && !r.ok ? (
            <div className="p-4 leading-relaxed">
              <div className="os-h mb-2">QUERY REJECTED</div>
              <p>{r.error}</p>
              {r.hint && <p className="os-dim mt-1">{r.hint}</p>}
            </div>
          ) : (
            <div className="p-5 leading-relaxed max-w-[640px]">
              <div className="os-h mb-2">RECORDS TERMINAL</div>
              <p className="os-dim mb-3">
                Write a query above and run it. Everything in the case files is in four tables: persons, access_logs,
                witness_statements and transactions. When a result shows you something that matters, it goes in your notebook.
              </p>
              <div className="mb-1">Not sure where to begin? Load one of these:</div>
              {STARTERS.map((s) => (
                <button key={s.label} type="button" className="os-btn mr-2 mb-2" onClick={() => loadSql(s.sql)}>
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---- history / evidence / tips ---- */}
      <aside className="term__right" aria-label="Investigation panel">
        <div className="flex border-b border-[rgba(242,180,90,0.3)]" role="tablist">
          {(["history", "evidence", "tips"] as RightTab[]).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={`tab-btn ${tab === t ? "is-active" : ""}`} onClick={() => setTab(t)}>
              {t === "history" ? "LOG" : t === "evidence" ? `CLUES ${discoveredList.length}` : "TIPS"}
            </button>
          ))}
        </div>
        <div className="os-scroll flex-1">
          {tab === "history" &&
            (state.history.length === 0 ? (
              <div className="p-3 os-dim text-[12px]">No queries yet. Every query you run is logged here. Click one to load it again.</div>
            ) : (
              state.history.map((h) => (
                <button key={h.id} type="button" className="history-item" onClick={() => loadSql(h.sql)} title="Load into editor">
                  <div className="flex justify-between os-dim mb-0.5">
                    <span>#{h.id}</span>
                    <span>
                      {h.ok ? `${h.rowCount} rows` : "error"}
                      {h.found ? ` · ◆${h.found}` : ""}
                    </span>
                  </div>
                  <code style={{ color: h.ok ? undefined : "#ff9a6e" }}>{h.sql.trim()}</code>
                </button>
              ))
            ))}
          {tab === "evidence" && (
            <div className="p-2">
              {discoveredList.length === 0 && <div className="p-1 os-dim text-[12px]">Nothing yet. Evidence you uncover is listed here and in your notebook.</div>}
              {discoveredList.map((c) => (
                <div key={c!.id} className="px-1 py-2 border-b border-[rgba(242,180,90,0.12)] text-[12px] leading-snug">
                  <div className="os-bright">◆ {c!.title}</div>
                  <div className="os-dim">{c!.category.toUpperCase()}</div>
                </div>
              ))}
              <button type="button" className="os-btn mt-3 w-full justify-center" onClick={() => openOverlay({ type: "notebook" })}>
                OPEN NOTEBOOK
              </button>
            </div>
          )}
          {tab === "tips" && (
            <div className="p-3 text-[12px] leading-relaxed">
              {caseDef.hints.slice(0, state.hintsUsed).map((h, i) => (
                <div key={i} className="mb-4">
                  <div className="os-bright">TIP {i + 1} · {h.title.toUpperCase()}</div>
                  <p className="mt-1">{h.text}</p>
                  {h.sql && (
                    <button type="button" className="os-btn mt-2" onClick={() => loadSql(h.sql!)}>
                      Load example
                    </button>
                  )}
                </div>
              ))}
              {state.hintsUsed < caseDef.hints.length ? (
                <button type="button" className="os-btn" onClick={() => dispatch({ type: "USE_HINT" })}>
                  {state.hintsUsed === 0 ? "Ask Sgt. Brennan for a tip" : "Another tip"}
                </button>
              ) : (
                <div className="os-dim">No more tips. The rest is detective work.</div>
              )}
              <div className="os-dim mt-3">Tips used: {state.hintsUsed}/{caseDef.hints.length}</div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
