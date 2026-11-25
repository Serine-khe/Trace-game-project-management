"use client";

import { useMemo, useState } from "react";
import { useGame, type SuspectMark } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { sfx } from "@/lib/sfx";
import { CATEGORY_LABEL, CATEGORY_ORDER, describeSource } from "./clueMeta";

const NEXT_MARK: Record<SuspectMark, SuspectMark> = { unknown: "suspect", suspect: "cleared", cleared: "unknown" };
const MARK_LABEL: Record<SuspectMark, string> = { unknown: "?", suspect: "SUSPECT", cleared: "cleared" };

export function EvidenceNotebook() {
  const { caseDef, state, dispatch, closeOverlay, openOverlay, clueById, resetGame } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);

  const entries = useMemo(
    () =>
      Object.entries(state.discovered)
        .map(([id, d]) => ({ id, d, clue: clueById(id) }))
        .filter((e) => e.clue)
        .sort((a, b) => a.d.at - b.d.at),
    [state.discovered, clueById],
  );

  return (
    <Overlay label="Detective's notebook" onClose={closeOverlay} closeText="Close notebook">
      <div className="notebook">
        <section className="notebook__page notebook__page--left" aria-label="Evidence">
          <h2>Evidence</h2>
          {entries.length === 0 && (
            <p className="notebook__entry opacity-70">
              Nothing written down yet. Read the case file, then get on the terminal. Facts get noted here when you find them.
            </p>
          )}
          {CATEGORY_ORDER.map((cat) => {
            const list = entries.filter((e) => e.clue!.category === cat);
            if (list.length === 0) return null;
            return (
              <div key={cat} className="mb-4">
                <div className="notebook__entry underline decoration-wavy decoration-[rgba(190,60,50,0.5)]">{CATEGORY_LABEL[cat]}</div>
                {list.map(({ id, d, clue }) => (
                  <div key={id} className="notebook__entry pl-3">
                    — {clue!.title}
                    <p className="pl-4 -mt-1 leading-[26px]">
                      {clue!.detail} <span className="opacity-60">({describeSource(d.source, caseDef)})</span>
                    </p>
                  </div>
                ))}
              </div>
            );
          })}
        </section>

        <section className="notebook__page notebook__page--right" aria-label="Hypotheses">
          <h2>Suspects</h2>
          <div className="notebook__entry mb-2">
            {caseDef.persons.map((p) => {
              const mark = state.suspectMarks[p.id] ?? "unknown";
              return (
                <div key={p.id} className="flex items-baseline justify-between gap-2">
                  <span style={{ textDecoration: mark === "cleared" ? "line-through" : undefined, opacity: mark === "cleared" ? 0.55 : 1 }}>
                    {p.name} <span className="opacity-60 text-[17px]">· {p.occupation}</span>
                  </span>
                  <button
                    type="button"
                    className="handwriting text-[19px] px-2 leading-6 border border-transparent hover:border-[rgba(30,46,77,0.4)]"
                    style={{ color: mark === "suspect" ? "#9b2a20" : "#223352", minWidth: 86 }}
                    title="Click to change your assessment"
                    onClick={() => {
                      sfx.click();
                      dispatch({ type: "MARK_SUSPECT", personId: p.id, mark: NEXT_MARK[mark] });
                    }}
                  >
                    {mark === "suspect" ? "◯ " : ""}
                    {MARK_LABEL[mark]}
                  </button>
                </div>
              );
            })}
          </div>

          <h2 className="mt-6">Theory</h2>
          <label className="sr-only" htmlFor="theory">
            Your working theory
          </label>
          <textarea
            id="theory"
            value={state.notes}
            placeholder="Who, when, how, why… write it down."
            onChange={(e) => dispatch({ type: "SET_NOTES", notes: e.target.value })}
          />

          <div className="flex flex-wrap gap-3 items-center mt-4 mb-2" style={{ fontFamily: "var(--font-typewriter)" }}>
            <button
              type="button"
              className="paper-btn paper-btn--solid"
              onClick={() => {
                sfx.paper();
                openOverlay({ type: "conclusion" });
              }}
            >
              {state.solved ? "Review filed report" : "File report to the DA →"}
            </button>
            {state.lastConclusion && (
              <span className="text-[13px]" style={{ color: state.lastConclusion.verdict === "solved" ? "#2f5d2f" : "#9b2a20" }}>
                Last report: {state.lastConclusion.headline}
              </span>
            )}
          </div>

          <div className="mt-8 text-[13px] opacity-70" style={{ fontFamily: "var(--font-courier)" }}>
            {confirmReset ? (
              <span>
                Burn your notes and start over?{" "}
                <button type="button" className="underline mr-3" onClick={resetGame}>
                  Yes, start over
                </button>
                <button type="button" className="underline" onClick={() => setConfirmReset(false)}>
                  Keep them
                </button>
              </span>
            ) : (
              <button type="button" className="underline" onClick={() => setConfirmReset(true)}>
                Start the case over
              </button>
            )}
          </div>
        </section>
      </div>
    </Overlay>
  );
}
