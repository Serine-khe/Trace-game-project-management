"use client";

import { useEffect, useRef, useState } from "react";
import { useGame, type AppId } from "@/game/GameContext";
import { ApplicationWindow } from "./ApplicationWindow";
import { AppGlyph, DesktopIcon } from "./DesktopIcon";
import { CaseRecordsApp } from "./apps/CaseRecordsApp";
import { PersonsOfInterestApp } from "./apps/PersonsOfInterestApp";
import { WitnessStatementsApp } from "./apps/WitnessStatementsApp";
import { LocationsApp } from "./apps/LocationsApp";
import { EvidenceApp } from "./apps/EvidenceApp";
import { SQLTerminal } from "@/components/sql/SQLTerminal";

const APPS: { id: AppId; label: string; title: string }[] = [
  { id: "records", label: "Case Records", title: "CASE RECORDS · DATABASE CATALOGUE" },
  { id: "persons", label: "Persons of Interest", title: "PERSONS OF INTEREST" },
  { id: "statements", label: "Witness Statements", title: "WITNESS STATEMENTS" },
  { id: "locations", label: "Locations & Access Logs", title: "LOCATIONS & ACCESS LOGS" },
  { id: "terminal", label: "SQL Terminal", title: "SQL TERMINAL · RECORDS QUERY" },
  { id: "evidence", label: "Evidence", title: "EVIDENCE LOG" },
];

function AppBody({ id }: { id: AppId }) {
  switch (id) {
    case "records":
      return <CaseRecordsApp />;
    case "persons":
      return <PersonsOfInterestApp />;
    case "statements":
      return <WitnessStatementsApp />;
    case "locations":
      return <LocationsApp />;
    case "terminal":
      return <SQLTerminal />;
    case "evidence":
      return <EvidenceApp />;
  }
}

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(t);
  }, []);
  return `MON 16 JUN 1952 · ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export function ComputerDesktop({ onPowerOff }: { onPowerOff: () => void }) {
  const { state, dispatch, openApp, setScreenBounds } = useGame();
  const area = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ w: 1000, h: 600 });
  const clock = useClock();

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
      if (target.closest(".cm-editor") && document.querySelector(".cm-tooltip-autocomplete")) return;
      if (top) dispatch({ type: "CLOSE_WINDOW", id: top.id });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [top, state.overlay, dispatch]);

  const evidenceCount = Object.keys(state.discovered).length;

  return (
    <div className="os">
      <div className="os-desktop" ref={area}>
        <svg className="os-seal" viewBox="0 0 200 200" aria-hidden>
          <g fill="none" stroke="#f2b45a" strokeWidth="2">
            <path d="M100 10 L120 40 L156 34 L150 70 L182 90 L156 114 L166 150 L130 150 L114 184 L100 160 L86 184 L70 150 L34 150 L44 114 L18 90 L50 70 L44 34 L80 40 Z" />
            <circle cx="100" cy="98" r="44" />
            <circle cx="100" cy="98" r="38" />
          </g>
          <text x="100" y="94" textAnchor="middle" fill="#f2b45a" fontSize="14" fontFamily="var(--font-crt)" letterSpacing="2">BAYPORT</text>
          <text x="100" y="110" textAnchor="middle" fill="#f2b45a" fontSize="11" fontFamily="var(--font-crt)" letterSpacing="2">POLICE · 1887</text>
        </svg>

        <div className="os-icons">
          {APPS.map((a) => (
            <DesktopIcon key={a.id} id={a.id} label={a.label} badge={a.id === "evidence" ? evidenceCount : undefined} onOpen={() => openApp(a.id)} />
          ))}
        </div>

        {state.windows.length === 0 && (
          <div className="absolute right-5 bottom-4 text-right text-[12px] os-dim leading-relaxed pointer-events-none max-w-[340px] max-sm:hidden">
            BPD RECORDS SYSTEM · TRACE/OS v2.1
            <br />
            Case 52-014 is loaded. Browse the files, then open the
            <br />
            <span className="os-bright">SQL TERMINAL</span> to question the records.
          </div>
        )}

        {state.windows.map((w) => {
          const app = APPS.find((a) => a.id === w.id)!;
          return (
            <ApplicationWindow key={w.id} win={w} title={app.title} focused={top?.id === w.id} bounds={bounds}>
              <AppBody id={w.id} />
            </ApplicationWindow>
          );
        })}
      </div>

      <footer className="os-taskbar">
        <span className="os-taskbar__brand">TRACE</span>
        <div className="flex gap-1.5 flex-1 min-w-0 overflow-hidden">
          {state.windows.map((w) => {
            const app = APPS.find((a) => a.id === w.id)!;
            const active = top?.id === w.id;
            return (
              <button
                key={w.id}
                type="button"
                className={`os-task ${active ? "is-active" : ""}`}
                onClick={() => (active ? dispatch({ type: "MINIMIZE", id: w.id }) : dispatch({ type: "FOCUS_WINDOW", id: w.id }))}
                title={app.label}
              >
                <span className="inline-block w-[14px] h-[14px] align-[-2px] mr-1.5">
                  <AppGlyph id={w.id} />
                </span>
                {app.label}
              </button>
            );
          })}
        </div>
        <button type="button" className="os-task" onClick={() => openApp("evidence")} title="Evidence log">
          ◆ {evidenceCount}
        </button>
        <span className="os-dim text-[12px] whitespace-nowrap max-sm:hidden">{clock}</span>
        <button type="button" className="os-btn" onClick={onPowerOff} title="Switch off and return to the desk">
          ⏻ DESK
        </button>
      </footer>
    </div>
  );
}
