"use client";

import { useEffect, useMemo, useState } from "react";
import { useGame } from "@/game/GameContext";
import { sfx } from "@/lib/sfx";
import { ComputerDesktop } from "./ComputerDesktop";

type Phase = "boot" | "desktop";

function BootSequence({ lines, onDone }: { lines: string[]; onDone: () => void }) {
  const { t } = useGame();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown >= lines.length) {
      const t = window.setTimeout(onDone, 900);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => {
      setShown((n) => n + 1);
      if (lines[shown]) sfx.key();
    }, lines[shown]?.includes("....") ? 220 : 90);
    return () => window.clearTimeout(t);
  }, [shown, lines, onDone]);

  useEffect(() => {
    const skip = () => onDone();
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, [onDone]);

  return (
    <div className="boot" onClick={onDone} role="log" aria-label="TRACE/OS">
      {lines.slice(0, shown).join("\n")}
      <span className="blink">█</span>
      <div className="absolute bottom-5 right-7 text-[16px] opacity-60">{t("skip")}</div>
    </div>
  );
}

/** The computer view: CRT bezel, power animation, boot, then the desktop. */
export function CRTMonitor() {
  const { caseDef, state, dispatch, t } = useGame();
  const [phase, setPhase] = useState<Phase>(state.booted ? "desktop" : "boot");
  const [poweringOff, setPoweringOff] = useState(false);
  // The power-on animation leaves a transform that would offset fixed-position
  // popups (e.g. SQL autocomplete), so the class is dropped once it finishes.
  const [warmedUp, setWarmedUp] = useState(false);

  useEffect(() => {
    sfx.powerOn();
  }, []);

  const bootLines = useMemo(() => {
    const records = caseDef.tables.reduce((n, t) => n + t.rows.length, 0);
    return [
      t("bureau"),
      "TRACE/OS  1986",
      "",
      t("bootMemory"),
      t("bootCase", { n: caseDef.number }),
      t("bootTables", { t: caseDef.tables.length, r: records }),
      "",
      "SQL",
      "",
      t("bootWelcome"),
    ];
  }, [caseDef, t]);

  const finishBoot = () => {
    if (!state.booted) dispatch({ type: "BOOTED" });
    setPhase("desktop");
  };

  const powerOff = () => {
    if (poweringOff) return;
    sfx.powerOff();
    setPoweringOff(true);
    window.setTimeout(() => dispatch({ type: "SET_VIEW", view: "desk" }), 520);
  };

  return (
    <div className="crt-room">
      <div className="crt-bezel">
        <div className="crt-screen-wrap">
          <div className="crt-screen">
            <div
              className={`crt-content ${poweringOff ? "crt-power-off" : warmedUp ? "" : "crt-power-on"}`}
              onAnimationEnd={(e) => e.target === e.currentTarget && setWarmedUp(true)}
            >
              {phase === "boot" ? <BootSequence lines={bootLines} onDone={finishBoot} /> : <ComputerDesktop onPowerOff={powerOff} />}
            </div>
            <div className="crt-scanlines" />
            <div className="crt-vignette" />
            <div className="crt-glare" />
          </div>
        </div>
        <div className="crt-chin">
          <button type="button" className="crt-power" onClick={powerOff} aria-label={t("backToDesk")}>
            <span className="crt-led" aria-hidden />
            {t("powerOff")}
          </button>
          <span className="crt-badge max-sm:hidden">TRACE · 1986</span>
          <div className="crt-knobs" aria-hidden>
            <img className="crt-knob" src="/art/os/knob.svg" alt="" />
            <img className="crt-knob" src="/art/os/knob.svg" alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
