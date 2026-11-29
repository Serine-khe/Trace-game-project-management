"use client";

import { useMemo, useState } from "react";
import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { sfx } from "@/lib/sfx";
import type { ClueCategory } from "@/game/types";
import { tx } from "@/game/i18n";
import { CATEGORY_KEY, CATEGORY_ORDER, proofSlots, sourceKey } from "./clueMeta";

export function EvidenceNotebook() {
  const { caseDef, lang, state, dispatch, closeOverlay, openOverlay, clueById, resetGame, t } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);
  const [picking, setPicking] = useState<{ personId: number; slot: ClueCategory } | null>(null);

  const entries = useMemo(
    () =>
      Object.entries(state.discovered)
        .map(([id, d]) => ({ id, d, clue: clueById(id) }))
        .filter((e) => e.clue)
        .sort((a, b) => a.d.at - b.d.at),
    [state.discovered, clueById],
  );

  const slots = proofSlots(caseDef);
  const suspects = caseDef.persons.filter((p) => p.suspect !== false);

  const put = (clueId: string | null) => {
    if (!picking) return;
    sfx.click();
    dispatch({ type: "SET_BOARD", personId: picking.personId, slot: picking.slot, clueId });
    setPicking(null);
  };

  return (
    <Overlay label={t("notebook")} onClose={closeOverlay} closeText={t("closeNotebook")}>
      <div className="notebook">
        <section className="notebook__page notebook__page--left" aria-label={t("clues")}>
          <h2>{t("clues")}</h2>
          {entries.length === 0 && <p className="notebook__entry opacity-70">{t("noClues")}</p>}
          {CATEGORY_ORDER.map((cat) => {
            const list = entries.filter((e) => e.clue!.category === cat);
            if (list.length === 0) return null;
            return (
              <div key={cat} className="mb-4">
                <div className="notebook__entry underline decoration-wavy decoration-[rgba(190,60,50,0.5)]">{t(CATEGORY_KEY[cat])}</div>
                {list.map(({ id, d, clue }) => (
                  <div key={id} className="notebook__entry pl-3">
                    — {clue!.title}
                    <p className="pl-4 -mt-1 leading-[26px]">
                      {clue!.detail} <span className="opacity-60">({t(sourceKey(d.source, caseDef))})</span>
                    </p>
                  </div>
                ))}
              </div>
            );
          })}
        </section>

        <section className="notebook__page notebook__page--right" aria-label={t("board")}>
          <h2>{t("board")}</h2>
          <p className="notebook__entry opacity-70 mb-2">{t("boardTip")}</p>

          {suspects.map((p) => (
            <div key={p.id} className="board-card">
              <div className="board-card__name">
                {p.name} <span className="opacity-60">· {p.occupation}</span>
              </div>
              <div className="board-card__boxes">
                {slots.map((slot) => {
                  const clue = clueById(state.board[p.id]?.[slot] ?? "");
                  const open = picking?.personId === p.id && picking.slot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      className={`board-box ${clue ? "is-full" : ""} ${open ? "is-open" : ""}`}
                      aria-expanded={open}
                      onClick={() => {
                        sfx.click();
                        setPicking(open ? null : { personId: p.id, slot });
                      }}
                    >
                      <span className="board-box__label">{t(CATEGORY_KEY[slot])}</span>
                      <span>{clue ? clue.title : t("emptyBox")}</span>
                    </button>
                  );
                })}
              </div>
              {picking?.personId === p.id && (
                <div className="board-picker">
                  <div className="board-box__label">{entries.length ? t("chooseClue") : t("noClues")}</div>
                  {entries.map(({ id, clue }) => (
                    <button key={id} type="button" className="board-picker__item" onClick={() => put(id)}>
                      {clue!.title}
                    </button>
                  ))}
                  <div className="flex gap-4 mt-1">
                    {state.board[p.id]?.[picking.slot] && (
                      <button type="button" className="underline" onClick={() => put(null)}>
                        {t("removeClue")}
                      </button>
                    )}
                    <button type="button" className="underline" onClick={() => setPicking(null)}>
                      {t("cancel")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="flex flex-wrap gap-3 items-center mt-4 mb-2" style={{ fontFamily: "var(--font-typewriter)" }}>
            <button
              type="button"
              className="paper-btn paper-btn--solid"
              onClick={() => {
                sfx.paper();
                openOverlay({ type: "conclusion" });
              }}
            >
              {state.solved ? t("seeAnswer") : t("giveAnswer")}
            </button>
            {state.lastConclusion && (
              <span className="text-[13px]" style={{ color: state.lastConclusion.verdict === "solved" ? "#2f5d2f" : "#9b2a20" }}>
                {tx(state.lastConclusion.headline, lang)}
              </span>
            )}
          </div>

          <div className="mt-6 text-[13px] opacity-70" style={{ fontFamily: "var(--font-courier)" }}>
            {confirmReset ? (
              <span>
                {t("startOverAsk")}{" "}
                <button
                  type="button"
                  className="underline mr-3"
                  onClick={() => {
                    setConfirmReset(false);
                    resetGame();
                  }}
                >
                  {t("yes")}
                </button>
                <button type="button" className="underline" onClick={() => setConfirmReset(false)}>
                  {t("no")}
                </button>
              </span>
            ) : (
              <button type="button" className="underline" onClick={() => setConfirmReset(true)}>
                {t("startOver")}
              </button>
            )}
          </div>
        </section>
      </div>
    </Overlay>
  );
}
