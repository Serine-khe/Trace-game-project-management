"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "@/game/GameContext";
import { SQL_HELP } from "@/game/i18n";
import { api, type QueryResponse } from "@/lib/api";
import { sfx } from "@/lib/sfx";
import type { TableSchema } from "@/game/types";
import { useMission } from "@/components/ui/Mission";
import { badgeIndex, lockedTables } from "@/game/badges";
import { SqlEditor, type SqlEditorHandle } from "./SqlEditor";
import { QueryResults } from "./QueryResults";

type RightTab = "help" | "log";

interface Outcome {
  response: QueryResponse;
  newClues: string[];
}

// Survives the terminal window being closed or the player stepping back to the
// desk. The key ties it to one run and one language.
let lastOutcome: { key: string; outcome: Outcome } | null = null;

export function SQLTerminal() {
  const { caseDef, lang, state, dispatch, discover, clueById, t } = useGame();
  const outcomeKey = `${caseDef.id}:${state.runId}:${lang}`;
  const [schema, setSchema] = useState<TableSchema[] | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [outcome, setOutcomeState] = useState<Outcome | null>(lastOutcome?.key === outcomeKey ? lastOutcome.outcome : null);
  const [tab, setTab] = useState<RightTab>("help");
  const [showSide, setShowSide] = useState(false);
  const editor = useRef<SqlEditorHandle>(null);
  const draftTimer = useRef<number | undefined>(undefined);
  const latestDraft = useRef<string | null>(null);
  const runningRef = useRef(false);
  const mission = useMission();

  const setOutcome = (o: Outcome | null) => {
    lastOutcome = o ? { key: outcomeKey, outcome: o } : null;
    setOutcomeState(o);
  };

  // A new language or a restart makes old results and messages stale.
  useEffect(() => {
    if (lastOutcome && lastOutcome.key !== outcomeKey) setOutcome(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcomeKey]);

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
    api.getSchema(caseDef.id, lang).then((s) => {
      if (!alive) return;
      setSchema(s);
      setExpanded((e) => e ?? s[0]?.name ?? null);
    });
    return () => {
      alive = false;
    };
  }, [caseDef.id, lang]);

  // External requests to load SQL into the editor.
  const injectNonce = state.terminalInject?.nonce;
  useEffect(() => {
    if (state.terminalInject && editor.current) editor.current.setValue(state.terminalInject.sql);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [injectNonce, schema]);

  const completionSchema = useMemo(
    () => Object.fromEntries((schema ?? []).map((tb) => [tb.name, tb.columns.map((c) => c.name)])),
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
    const response = await api.runQuery(caseDef.id, sql, lang, Object.keys(state.discovered));
    let newClues: string[] = [];
    if (response.ok) {
      newClues = await discover(response.discoveries, `query:${(state.history[0]?.id ?? 0) + 1}`);
      dispatch({ type: "ADD_HISTORY", entry: { sql, ok: true, rowCount: response.rowCount, found: newClues.length } });
    } else {
      sfx.error();
      dispatch({ type: "ADD_HISTORY", entry: { sql, ok: false, error: response.error } });
    }
    setOutcome({ response, newClues });
    runningRef.current = false;
    setRunning(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseDef.id, lang, discover, dispatch, state.history, state.discovered, outcomeKey]);

  const loadSql = (sql: string) => {
    sfx.click();
    editor.current?.setValue(sql);
  };

  const badges = caseDef.badges;
  const badgeNow = badges ? badges[badgeIndex(badges, Object.keys(state.discovered))]?.id : undefined;
  const locked = lockedTables(badges, Object.keys(state.discovered));

  const r = outcome?.response;
  const rows = (n: number) => (n === 1 ? t("rows1") : t("rowsN", { n }));

  // ---- status line ----
  let status: { cls: string; text: React.ReactNode } = { cls: "", text: <span className="os-dim">{t("ready")}</span> };
  if (running) status = { cls: "", text: <span>{t("searching")}<span className="blink">_</span></span> };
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
    const base = rows(r.rowCount);
    if (outcome!.newClues.length) {
      status = {
        cls: "term__status--found",
        text: (
          <span>
            {base} · <strong className="os-bright">◆ {t("newClue")}</strong> {outcome!.newClues.map((id) => clueById(id)?.title).join(" · ")}
          </span>
        ),
      };
    } else if (r.hints?.length) {
      status = { cls: "", text: <span>{base} · <span className="os-bright">{r.hints[0]}</span></span> };
    } else if (r.rowCount === 0) {
      status = { cls: "", text: <span>{base} · {t("noRows")}</span> };
    } else {
      status = { cls: "", text: <span>{base}</span> };
    }
  }

  return (
    <div className={`term ${showSide ? "term--show-right" : ""}`}>
      {/* ---- tables ---- */}
      <aside className="term__side" aria-label={t("tables")}>
        <div className="term__panel-title">{t("tables")}</div>
        {badgeNow && <div className="term__badge">🪪 {t("badge", { x: badgeNow })}</div>}
        <div className="os-scroll flex-1">
          {!schema && <div className="p-3 os-dim">{t("loading")}</div>}
          {schema?.map((tb) => (
            <div key={tb.name}>
              <button type="button" className="tree-table" aria-expanded={expanded === tb.name} onClick={() => setExpanded(expanded === tb.name ? null : tb.name)}>
                <span>
                  {expanded === tb.name ? "▾" : "▸"} {tb.name}
                </span>
                {locked.has(tb.name) && (
                  <span className="term__lock" title={t("lockedTable", { x: locked.get(tb.name)! })} aria-label={t("lockedTable", { x: locked.get(tb.name)! })}>
                    🔒 {locked.get(tb.name)}
                  </span>
                )}
                <span className="os-dim">{tb.rowCount}</span>
              </button>
              {expanded === tb.name && (
                <div className="pb-2">
                  <div className="px-3 pb-1 text-[11px] os-bright">{tb.label}</div>
                  {tb.columns.map((c) => (
                    <button key={c.name} type="button" className="tree-col" title={[c.type, c.note].filter(Boolean).join(" · ")} onClick={() => editor.current?.insert(c.name)}>
                      <span>
                        {c.key === "PK" ? "⚿ " : c.key === "FK" ? "↗ " : "  "}
                        {c.name}
                      </span>
                      <span className="os-dim">{c.type}</span>
                    </button>
                  ))}
                  <div className="px-3 pt-1 text-[11px] os-dim leading-snug">{tb.description}</div>
                  <button type="button" className="os-btn mx-3 mt-2" onClick={() => loadSql(`SELECT * FROM ${tb.name};`)}>
                    {t("showRows")}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="p-2 text-[11px] os-dim border-t border-[rgba(242,180,90,0.2)]">{t("columnTip")}</div>
      </aside>

      {/* ---- editor + results ---- */}
      <section className="term__main">
        <div className="term__toolbar">
          <button type="button" className="os-btn os-btn--primary" onClick={() => void run()} disabled={running}>
            ▶ {t("run")}
          </button>
          <button type="button" className="os-btn" onClick={() => loadSql("")}>
            {t("clear")}
          </button>
          <span className="flex-1" />
          <button type="button" className="os-btn term__side-toggle" aria-pressed={showSide} onClick={() => setShowSide((s) => !s)}>
            ? {t("help")}
          </button>
        </div>
        <div className="term__editor">
          {schema ? (
            <SqlEditor
              ref={editor}
              initialValue={state.terminalDraft}
              schema={completionSchema}
              onChange={onChange}
              onRun={() => void run()}
              placeholderText={t("typeHere")}
              label={t("editorLabel")}
            />
          ) : (
            <div className="p-3 os-dim">{t("loading")}</div>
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
              <div className="os-h mb-2">{t("queryError")}</div>
              <p>{r.error}</p>
              {r.hint && <p className="os-dim mt-1">{r.hint}</p>}
            </div>
          ) : (
            <div className="p-5 leading-relaxed max-w-[640px]">
              <div className="os-h mb-2">{t("appTerminal").toUpperCase()}</div>
              <p className="os-dim mb-3">{t("terminalIntro")}</p>
              {caseDef.starters?.length ? (
                <>
                  <div className="mb-1">{t("startWith")}</div>
                  {caseDef.starters.map((s) => (
                    <button key={s.label} type="button" className="os-btn mr-2 mb-2" onClick={() => loadSql(s.sql)}>
                      {s.label}
                    </button>
                  ))}
                </>
              ) : null}
            </div>
          )}
        </div>
      </section>

      {/* ---- help / my queries ---- */}
      <aside className="term__right" aria-label={t("help")}>
        <div className="flex border-b border-[rgba(242,180,90,0.3)]" role="tablist">
          {(["help", "log"] as RightTab[]).map((x) => (
            <button key={x} type="button" role="tab" aria-selected={tab === x} className={`tab-btn ${tab === x ? "is-active" : ""}`} onClick={() => setTab(x)}>
              {x === "help" ? t("help") : t("log")}
            </button>
          ))}
        </div>
        <div className="os-scroll flex-1">
          {tab === "help" && (
            <div className="p-3 text-[12px] leading-relaxed">
              {mission && (
                <div className="mb-4 pb-3 border-b border-[rgba(242,180,90,0.2)]">
                  <div className="os-bright">{t("step", { n: mission.n, total: mission.total })}</div>
                  <p className="mt-1">{mission.step.text}</p>
                  {mission.step.sql && (
                    <button type="button" className="os-btn mt-2" onClick={() => loadSql(mission.step.sql!)}>
                      {t("useThis")}
                    </button>
                  )}
                </div>
              )}
              <table className="sql-help">
                <tbody>
                  {SQL_HELP.map((h) => (
                    <tr key={h.word}>
                      <td className="os-bright">{h.word}</td>
                      <td>{h[lang]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {tab === "log" &&
            (state.history.length === 0 ? (
              <div className="p-3 os-dim text-[12px]">{t("noQueries")}</div>
            ) : (
              state.history.map((h) => (
                <button key={h.id} type="button" className="history-item" onClick={() => loadSql(h.sql)}>
                  <div className="flex justify-between os-dim mb-0.5">
                    <span>#{h.id}</span>
                    <span>
                      {h.ok ? rows(h.rowCount ?? 0) : t("error")}
                      {h.found ? ` · ◆${h.found}` : ""}
                    </span>
                  </div>
                  <code style={{ color: h.ok ? undefined : "#ff9a6e" }}>{h.sql.trim()}</code>
                </button>
              ))
            ))}
        </div>
      </aside>
    </div>
  );
}
