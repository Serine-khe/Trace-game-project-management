"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { sfx, type SoundHandle } from "@/lib/sfx";

// A phone call to Ammi Slimane (or the case's own caller, see CaseDefinition.caller). The phone rings, he slides in, and his words
// appear in a speech bubble while his voice mumbles down the line. Hints come
// one at a time, as before; the last hint of each proof is a full query.

const RING_MS = 2600;
const CHAR_MS = 30;
/** Wait for him to slide in before he starts talking. */
const FIRST_LINE_DELAY_MS = 900;

interface Line {
  /** Index in caseDef.hints, when the line is a hint. */
  hint?: number;
  kicker?: string;
  text: string;
  sql?: string;
  delay?: number;
}

export function PhoneDialog() {
  const { caseDef, state, dispatch, closeOverlay, t } = useGame();
  const [phase, setPhase] = useState<"ringing" | "call">("ringing");
  const caller = caseDef.caller;
  const image = caller ? caller.image : "/art/slimane.webp";
  const [line, setLine] = useState<Line>({ text: caller?.hello ?? t("phoneHello"), delay: image ? FIRST_LINE_DELAY_MS : 300 });
  const [typed, setTyped] = useState(0);
  const ring = useRef<SoundHandle | null>(null);
  const voice = useRef<SoundHandle | null>(null);
  const pickedUp = useRef(false);

  const pickUp = useCallback(() => {
    if (pickedUp.current) return;
    pickedUp.current = true;
    ring.current?.stop(300);
    ring.current = null;
    sfx.click();
    setPhase("call");
  }, []);

  // The phone rings first, then he picks up.
  useEffect(() => {
    if (!pickedUp.current) ring.current = sfx.phoneRing();
    const timer = window.setTimeout(pickUp, RING_MS);
    return () => {
      window.clearTimeout(timer);
      ring.current?.stop(150);
      voice.current?.stop(150);
    };
  }, [pickUp]);

  // He talks: the words type out while his voice plays.
  useEffect(() => {
    if (phase !== "call") return;
    setTyped(0);
    let interval: number | undefined;
    const start = window.setTimeout(() => {
      voice.current?.stop(100);
      voice.current = sfx.babble(caller?.voiceRate ?? 1);
      interval = window.setInterval(() => {
        setTyped((n) => {
          if (n >= line.text.length) {
            window.clearInterval(interval);
            return n;
          }
          return n + 1;
        });
      }, CHAR_MS);
    }, line.delay ?? 0);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, line]);

  const done = typed >= line.text.length;
  const talking = phase === "call" && typed > 0 && !done;

  // His voice stops when he has said everything.
  useEffect(() => {
    if (phase === "call" && done) {
      voice.current?.stop(350);
      voice.current = null;
    }
  }, [phase, done]);

  const skip = () => {
    if (!done) setTyped(line.text.length);
  };

  const next = caseDef.hints[state.hintsUsed];
  const ask = () => {
    if (!next) return;
    sfx.click();
    const n = state.hintsUsed;
    dispatch({ type: "USE_HINT" });
    setLine({ hint: n, kicker: `${t("hint", { n: n + 1 })} · ${next.title.toUpperCase()}`, text: next.text, sql: next.sql });
  };

  const earlier = caseDef.hints.slice(0, state.hintsUsed).map((h, i) => ({ h, i })).filter(({ i }) => i !== line.hint);
  const costNote = next?.sql && !caseDef.hints.slice(0, state.hintsUsed).some((h) => h.sql);

  return (
    <Overlay label={t("phone")} onClose={closeOverlay} closeText={t("hangUp")}>
      {phase === "ringing" ? (
        <button type="button" className="call-ring" onClick={pickUp}>
          <span className="call-ring__icon" aria-hidden>
            ☎
          </span>
          <span className="call-ring__text">{caller?.calling ?? t("phoneCalling")}</span>
          <span className="call-ring__skip">{t("phoneSkip")}</span>
        </button>
      ) : (
        <>
          {image && (
            <div className="call-man" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" draggable={false} className={talking ? "is-talking" : undefined} />
            </div>
          )}

          <section className={`call-bubble ${image ? "" : "call-bubble--solo"}`} aria-live="polite" onClick={skip}>
            <div className="call-bubble__body">
            <div className="call-bubble__name">{(caller?.name ?? "Ammi Slimane").toUpperCase()}</div>
            {line.kicker && <div className="call-bubble__kicker">{line.kicker}</div>}
            <p className="call-bubble__text">
              <span>{line.text.slice(0, typed)}</span>
              {/* the rest, invisible, keeps the bubble from growing while he talks */}
              <span className="call-bubble__rest">{line.text.slice(typed)}</span>
            </p>

            {done && line.sql && <pre className="call-bubble__sql">{line.sql}</pre>}

            {done && (
              <div className="call-bubble__actions">
                {next ? (
                  <button type="button" className="paper-btn paper-btn--solid" onClick={ask}>
                    {state.hintsUsed === 0 ? t("askHint") : t("askAnother")}
                  </button>
                ) : (
                  <span className="italic opacity-80">{t("noMoreHints")}</span>
                )}
                <span className="text-[13px] opacity-70">{t("hintsUsed", { n: state.hintsUsed, total: caseDef.hints.length })}</span>
              </div>
            )}
            {done && costNote && <p className="text-[13px] mt-2 opacity-80">{t("hintCost")}</p>}

            {done && earlier.length > 0 && (
              <details className="call-bubble__earlier" onClick={(e) => e.stopPropagation()}>
                <summary>{t("earlierHints", { n: earlier.length })}</summary>
                {earlier.map(({ h, i }) => (
                  <div key={i} className="mt-3">
                    <div className="call-bubble__kicker">
                      {t("hint", { n: i + 1 })} · {h.title.toUpperCase()}
                    </div>
                    <p className="mt-1">{h.text}</p>
                    {h.sql && <pre className="call-bubble__sql">{h.sql}</pre>}
                  </div>
                ))}
              </details>
            )}
            </div>
          </section>
        </>
      )}
    </Overlay>
  );
}
