"use client";

import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { sfx } from "@/lib/sfx";

/** Hints, one at a time, from Ammi Slimane. The last hint of each proof is a full query. */
export function PhoneDialog() {
  const { caseDef, state, dispatch, closeOverlay, t } = useGame();
  const revealed = caseDef.hints.slice(0, state.hintsUsed);
  const next = caseDef.hints[state.hintsUsed];

  return (
    <Overlay label={t("phone")} onClose={closeOverlay} closeText={t("hangUp")}>
      <div className="paper paper--sheet" style={{ ["--paper-rot" as string]: "0.4deg", maxWidth: 640 }}>
        <div className="typed-header">{t("phone").toUpperCase()} · AMMI SLIMANE</div>
        <p className="italic opacity-80 mb-5">
          {t("phoneIntro")} {revealed.length === 0 && t("phoneHello")}
        </p>

        {revealed.map((h, i) => (
          <div key={i} className="mb-5">
            <div className="text-[13px] tracking-[0.14em] opacity-70" style={{ fontFamily: "var(--font-typewriter)" }}>
              {t("hint", { n: i + 1 })} · {h.title.toUpperCase()}
            </div>
            <p className="mt-1">{h.text}</p>
            {h.sql && (
              <pre className="mt-2 p-3 text-[14px] whitespace-pre-wrap" style={{ background: "rgba(43,34,25,0.08)", borderLeft: "3px solid var(--ink)" }}>
                {h.sql}
              </pre>
            )}
          </div>
        ))}

        <div className="flex flex-wrap gap-3 mt-6 items-center">
          {next ? (
            <button
              type="button"
              className="paper-btn paper-btn--solid"
              onClick={() => {
                sfx.click();
                dispatch({ type: "USE_HINT" });
              }}
            >
              {revealed.length === 0 ? t("askHint") : t("askAnother")}
            </button>
          ) : (
            <span className="italic opacity-80">{t("noMoreHints")}</span>
          )}
          <span className="text-[13px] opacity-70">{t("hintsUsed", { n: state.hintsUsed, total: caseDef.hints.length })}</span>
        </div>
        {next?.sql && !revealed.some((h) => h.sql) && <p className="text-[13px] mt-3 opacity-80">{t("hintCost")}</p>}
      </div>
    </Overlay>
  );
}
