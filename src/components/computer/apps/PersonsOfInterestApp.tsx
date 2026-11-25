"use client";

import { useState } from "react";
import { useGame } from "@/game/GameContext";
import { Mugshot } from "./Mugshot";

export function PersonsOfInterestApp() {
  const { caseDef, state, dispatch, openApp } = useGame();
  const [selected, setSelected] = useState(caseDef.persons[1].id);
  const person = caseDef.persons.find((p) => p.id === selected)!;
  const row = caseDef.tables.find((t) => t.name === "persons")!.rows.find((r) => r[0] === person.id)!;
  const mark = state.suspectMarks[person.id] ?? "unknown";
  const statement = caseDef.tables.find((t) => t.name === "witness_statements")!.rows.find((r) => r[1] === person.id);

  return (
    <div className="absolute inset-0 grid grid-cols-[220px_1fr] max-sm:grid-cols-1">
      <nav className="os-scroll border-r border-[rgba(242,180,90,0.3)] max-sm:max-h-[150px] max-sm:border-r-0 max-sm:border-b" aria-label="Personnel">
        <div className="px-3 py-2 os-dim text-[11px] tracking-widest">PERSONNEL INDEX</div>
        {caseDef.persons.map((p) => {
          const m = state.suspectMarks[p.id];
          return (
            <button key={p.id} type="button" className={`os-list-item ${selected === p.id ? "is-active" : ""}`} onClick={() => setSelected(p.id)}>
              {p.name}
              {m === "suspect" ? " ◉" : m === "cleared" ? " ✓" : ""}
              <div className="os-dim text-[11px]">
                {p.id} · {p.occupation}
              </div>
            </button>
          );
        })}
      </nav>
      <div className="os-scroll p-4">
        <div className="grid grid-cols-[150px_1fr] gap-5 max-md:grid-cols-1">
          <div className="max-w-[150px]">
            <Mugshot person={person} />
          </div>
          <div>
            <div className="os-h">{person.name.toUpperCase()}</div>
            <div className="os-dim mb-3">
              {person.occupation} · {person.department}
            </div>
            <table className="os-table mb-3" style={{ width: "auto" }}>
              <tbody>
                <tr><td className="os-dim">PERSON ID</td><td>{person.id}</td></tr>
                <tr><td className="os-dim">AGE</td><td>{person.age}</td></tr>
                <tr><td className="os-dim">HIRED</td><td>{String(row[5])}</td></tr>
                <tr><td className="os-dim">RECORDS ROOM BADGE</td><td>{String(row[4])}</td></tr>
                <tr><td className="os-dim">PRIOR RECORD</td><td>{person.records}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <hr className="os-rule" />
        <div className="os-bright mb-1">KNOWN INFORMATION</div>
        <ul className="mb-3">
          {person.known.map((k, i) => (
            <li key={i} className="pl-4 -indent-4 mb-1">
              · {k}
            </li>
          ))}
        </ul>
        <div className="os-dim text-[12px] mb-3">
          {statement ? `Statement on file: ${String(statement[0])} (Witness Statements app).` : "No statement on file."}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <span className="os-dim text-[12px]">YOUR ASSESSMENT:</span>
          {(["unknown", "suspect", "cleared"] as const).map((m) => (
            <button
              key={m}
              type="button"
              className={`os-btn ${mark === m ? "os-btn--primary" : ""}`}
              onClick={() => dispatch({ type: "MARK_SUSPECT", personId: person.id, mark: m })}
            >
              {m.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            className="os-btn"
            onClick={() => {
              dispatch({
                type: "INJECT_SQL",
                sql: `SELECT location, direction, timestamp\nFROM access_logs\nWHERE person_id = ${person.id}\nORDER BY timestamp;`,
              });
              openApp("terminal");
            }}
          >
            ▶ Query this person
          </button>
        </div>
      </div>
    </div>
  );
}
