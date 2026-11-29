"use client";

import { useEffect, useRef, useState } from "react";
import { useGame, type AppId } from "@/game/GameContext";
import type { UIKey } from "@/game/i18n";
import { SQLTerminal } from "@/components/sql/SQLTerminal";
import { Mission } from "@/components/ui/Mission";
import { ApplicationWindow } from "./ApplicationWindow";
import { DesktopIcon, PixelIcon } from "./DesktopIcon";
import { CluesApp } from "./apps/CluesApp";
import { PeopleApp } from "./apps/PeopleApp";

const APPS: { id: AppId; key: UIKey }[] = [
  { id: "people", key: "appPeople" },
  { id: "terminal", key: "appTerminal" },
  { id: "clues", key: "appClues" },
];

function AppBody({ id }: { id: AppId }) {
  switch (id) {
    case "people":
      return <PeopleApp />;
    case "terminal":
      return <SQLTerminal />;
    case "clues":
      return <CluesApp />;
  }
}

function useClock(date: string) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  return `${date} · ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export function ComputerDesktop({ onPowerOff }: { onPowerOff: () => void }) {
  const { caseDef, state, dispatch, openApp, setScreenBounds, t } = useGame();
  const area = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ w: 1000, h: 600 });
  const clock = useClock(caseDef.clockDate ?? "");

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const b = { w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) };
      setBounds(b);
      setScreenBounds(b);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [setScreenBounds]);

  const visible = state.windows.filter((w) => !w.minimized);
  const top = visible.reduce<(typeof visible)[number] | null>((m, w) => (!m || w.z > m.z ? w : m), null);

  // Esc closes the front-most window (unless a paper overlay is open on top).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || state.overlay) return;
      const target = e.target as HTMLElement;
      // Esc while typing a query only closes the suggestion list, never the window.
      if (target.closest(".cm-editor")) return;
      if (top) dispatch({ type: "CLOSE_WINDOW", id: top.id });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [top, state.overlay, dispatch]);

  const clueCount = Object.keys(state.discovered).length;
  const label = (id: AppId) => t(APPS.find((a) => a.id === id)!.key);

  return (
    <div className="os">
      <Mission computer />
      <div className="os-desktop" ref={area}>
        <svg className="os-seal" viewBox="0 0 200 200" aria-hidden>
          <g fill="none" stroke="#f2b45a" strokeWidth="2">
            <path d="M100 10 L120 40 L156 34 L150 70 L182 90 L156 114 L166 150 L130 150 L114 184 L100 160 L86 184 L70 150 L34 150 L44 114 L18 90 L50 70 L44 34 L80 40 Z" />
            <circle cx="100" cy="98" r="44" />
            <circle cx="100" cy="98" r="38" />
          </g>
          <text x="100" y="94" textAnchor="middle" fill="#f2b45a" fontSize="14" fontFamily="var(--font-crt)" letterSpacing="2">TRACE</text>
          <text x="100" y="110" textAnchor="middle" fill="#f2b45a" fontSize="11" fontFamily="var(--font-crt)" letterSpacing="2">ALGER · 1986</text>
        </svg>

        <div className="os-icons">
          {APPS.map((a) => (
            <DesktopIcon key={a.id} id={a.id} label={t(a.key)} badge={a.id === "clues" ? clueCount : undefined} onOpen={() => openApp(a.id)} />
          ))}
        </div>

        {state.windows.length === 0 && (
          <div className="absolute right-5 bottom-4 text-right text-[12px] os-dim leading-relaxed pointer-events-none max-w-[340px] max-sm:hidden">
            <span className="os-bright">{t("osReady")}</span>
            <br />
            {t("osTip")}
          </div>
        )}

        {state.windows.map((w) => (
          <ApplicationWindow key={w.id} win={w} title={label(w.id).toUpperCase()} focused={top?.id === w.id} bounds={bounds}>
            <AppBody id={w.id} />
          </ApplicationWindow>
        ))}
      </div>

      <footer className="os-taskbar">
        <span className="os-taskbar__brand">TRACE</span>
        <div className="flex gap-1.5 flex-1 min-w-0 overflow-hidden">
          {state.windows.map((w) => {
            const active = top?.id === w.id;
            return (
              <button
                key={w.id}
                type="button"
                className={`os-task ${active ? "is-active" : ""}`}
                onClick={() => (active ? dispatch({ type: "MINIMIZE", id: w.id }) : dispatch({ type: "FOCUS_WINDOW", id: w.id }))}
                title={label(w.id)}
              >
                <PixelIcon id={w.id} size={20} />
                {label(w.id)}
              </button>
            );
          })}
        </div>
        <span className="os-clock max-sm:hidden">{clock}</span>
        <button type="button" className="os-btn" onClick={onPowerOff} title={t("backToDesk")}>
          ⏻ {t("desk")}
        </button>
      </footer>
    </div>
  );
}
