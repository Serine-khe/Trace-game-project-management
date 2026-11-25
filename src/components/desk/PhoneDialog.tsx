"use client";

import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { sfx } from "@/lib/sfx";

/** Progressive hints, delivered by the desk sergeant over the phone. */
export function PhoneDialog() {
  const { caseDef, state, dispatch, closeOverlay } = useGame();
  const revealed = caseDef.hints.slice(0, state.hintsUsed);
  const more = state.hintsUsed < caseDef.hints.length;

  return (
    <Overlay label="Telephone: Sgt. Brennan" onClose={closeOverlay} closeText="Hang up">
      <div className="paper paper--sheet" style={{ ["--paper-rot" as string]: "0.4deg", maxWidth: 640 }}>
        <div className="typed-header">TELEPHONE · RECORDS DESK · EXT. 214</div>
        <p className="italic opacity-80 mb-5">
          The line crackles. Sergeant Walt Brennan picks up on the second ring.
          {revealed.length === 0 && " “Detective. Stuck already?”"}
        </p>

        {revealed.map((h, i) => (
          <div key={i} className="mb-5">
            <div className="text-[13px] tracking-[0.14em] opacity-70" style={{ fontFamily: "var(--font-typewriter)" }}>
              TIP {i + 1} · {h.title.toUpperCase()}
            </div>
            <p className="mt-1">“{h.text}”</p>
            {h.sql && (
              <pre className="mt-2 p-3 text-[13px] whitespace-pre-wrap" style={{ background: "rgba(43,34,25,0.08)", borderLeft: "3px solid var(--ink)" }}>
                {h.sql}
              </pre>
            )}
          </div>
        ))}

        <div className="flex flex-wrap gap-3 mt-6 items-center">
          {more ? (
            <button
              type="button"
              className="paper-btn paper-btn--solid"
              onClick={() => {
                sfx.click();
                dispatch({ type: "USE_HINT" });
              }}
            >
              {revealed.length === 0 ? "Ask for a pointer" : "Ask for another pointer"}
            </button>
          ) : (
            <span className="italic opacity-80">“That's all I've got. The rest is detective work.”</span>
          )}
          <span className="text-[13px] opacity-70">
            Tips used: {state.hintsUsed} / {caseDef.hints.length}
          </span>
        </div>
      </div>
    </Overlay>
  );
}
