"use client";

import { useState } from "react";
import { useGame } from "@/game/GameContext";

// Schematic floor plans of the Harbor Building, with the badge-clock doors marked.
const SPOTS: Record<string, { x: number; y: number; w: number; h: number; plan: "ground" | "second" | "fourth" }> = {
  lobby: { x: 30, y: 60, w: 120, h: 70, plan: "ground" },
  service: { x: 170, y: 60, w: 80, h: 70, plan: "ground" },
  break: { x: 30, y: 60, w: 110, h: 70, plan: "second" },
  records: { x: 30, y: 50, w: 100, h: 80, plan: "fourth" },
  fourth: { x: 140, y: 50, w: 50, h: 80, plan: "fourth" },
  accounting: { x: 200, y: 50, w: 70, h: 80, plan: "fourth" },
};

const PLANS: { id: "ground" | "second" | "fourth"; label: string }[] = [
  { id: "fourth", label: "FOURTH FLOOR" },
  { id: "second", label: "SECOND FLOOR" },
  { id: "ground", label: "GROUND FLOOR" },
];

export function LocationsApp() {
  const { caseDef, dispatch, openApp } = useGame();
  const [selected, setSelected] = useState("records");
  const loc = caseDef.locations.find((l) => l.id === selected)!;

  return (
    <div className="absolute inset-0 grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] max-md:grid-cols-1 max-md:overflow-auto">
      <div className="os-scroll p-4 border-r border-[rgba(242,180,90,0.3)]">
        <div className="os-dim text-[11px] tracking-widest mb-2">HARBOR BUILDING · 1100 FRONT ST.</div>
        {PLANS.map((plan) => (
          <figure key={plan.id} className="mb-3">
            <figcaption className="text-[12px] os-dim mb-1">{plan.label}</figcaption>
            <svg viewBox="0 0 300 150" className="w-full max-w-[420px]" role="group" aria-label={plan.label}>
              <rect x="10" y="30" width="280" height="110" fill="none" stroke="#a87634" strokeWidth="2" />
              {plan.id === "ground" && <text x="20" y="22" fontSize="10" fill="#a87634" fontFamily="var(--font-plex)">FRONT ST. ↓   ALDER ALLEY →</text>}
              {caseDef.locations
                .filter((l) => SPOTS[l.id]?.plan === plan.id)
                .map((l) => {
                  const s = SPOTS[l.id];
                  const active = l.id === selected;
                  return (
                    <g
                      key={l.id}
                      role="button"
                      tabIndex={0}
                      aria-label={l.name}
                      onClick={() => setSelected(l.id)}
                      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelected(l.id)}
                      style={{ cursor: "pointer", outline: "none" }}
                    >
                      <rect
                        x={s.x}
                        y={s.y}
                        width={s.w}
                        height={s.h}
                        fill={active ? "rgba(242,180,90,0.25)" : "rgba(242,180,90,0.05)"}
                        stroke={active ? "#ffd99a" : "#a87634"}
                        strokeDasharray={l.registerName ? undefined : "4 3"}
                      />
                      <text x={s.x + 6} y={s.y + 16} fontSize="9.5" fill={active ? "#ffd99a" : "#f2b45a"} fontFamily="var(--font-plex)">
                        {l.name.toUpperCase().split(",")[0].slice(0, 16)}
                      </text>
                      {l.registerName && <circle cx={s.x + s.w - 8} cy={s.y + s.h - 8} r="4" fill="#f2b45a" />}
                    </g>
                  );
                })}
              {plan.id === "fourth" && <text x="34" y="122" fontSize="8" fill="#a87634" fontFamily="var(--font-plex)">CAB. 1–6</text>}
            </svg>
          </figure>
        ))}
        <div className="text-[11px] os-dim">● badge clock · dashed = not on the register</div>
      </div>
      <div className="os-scroll p-4">
        <div className="os-h">{loc.name.toUpperCase()}</div>
        <div className="os-dim mb-3">{loc.floor}</div>
        <p className="leading-relaxed mb-4">{loc.description}</p>
        <table className="os-table mb-4" style={{ width: "auto" }}>
          <tbody>
            <tr>
              <td className="os-dim">REGISTER VALUE</td>
              <td className="os-bright">{loc.registerName ? `location = '${loc.registerName}'` : "not logged"}</td>
            </tr>
            <tr>
              <td className="os-dim">DIRECTIONS LOGGED</td>
              <td>{loc.registerName === "FOURTH FLOOR" ? "CHECK" : loc.registerName ? "IN / OUT" : "—"}</td>
            </tr>
          </tbody>
        </table>
        {loc.registerName && (
          <button
            type="button"
            className="os-btn os-btn--primary"
            onClick={() => {
              dispatch({
                type: "INJECT_SQL",
                sql: `SELECT log_id, person_id, direction, timestamp\nFROM access_logs\nWHERE location = '${loc.registerName}'\nORDER BY timestamp;`,
              });
              openApp("terminal");
            }}
          >
            ▶ Query this door
          </button>
        )}
        <hr className="os-rule" />
        <div className="os-dim text-[12px] leading-relaxed">
          ABOUT THE REGISTER: Each badge clock stamps the holder&apos;s person_id with the time, to the second. The full register for 13–15 June
          is in table <span className="os-bright">access_logs</span>. Timestamps are text in the form &apos;YYYY-MM-DD HH:MM:SS&apos;, so
          BETWEEN and ORDER BY work as expected.
        </div>
      </div>
    </div>
  );
}
