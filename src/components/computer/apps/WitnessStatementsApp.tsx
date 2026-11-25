"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/game/GameContext";

const fmt = (ts: string) => ts.slice(5, 16).replace("-", "/").replace(" ", " · ");

export function WitnessStatementsApp() {
  const { caseDef, readItem, discover } = useGame();
  const rows = caseDef.tables.find((t) => t.name === "witness_statements")!.rows;
  const [selected, setSelected] = useState(String(rows[0][0]));
  const row = rows.find((r) => r[0] === selected)!;
  const person = caseDef.persons.find((p) => p.id === row[1]);

  useEffect(() => {
    readItem(`statement:${selected}`);
  }, [selected, readItem]);

  // Reading a statement on screen registers what it establishes (source: statement id).
  useEffect(() => {
    const grants = caseDef.statementGrants[selected];
    if (grants?.length) void discover(grants, `statement:${selected}`);
  }, [selected, caseDef.statementGrants, discover]);

  return (
    <div className="absolute inset-0 grid grid-cols-[230px_1fr] max-sm:grid-cols-1">
      <nav className="os-scroll border-r border-[rgba(242,180,90,0.3)] max-sm:max-h-[150px] max-sm:border-r-0 max-sm:border-b" aria-label="Statements">
        <div className="px-3 py-2 os-dim text-[11px] tracking-widest">STATEMENTS · 15 JUNE 1952</div>
        {rows.map((r) => {
          const p = caseDef.persons.find((x) => x.id === r[1]);
          return (
            <button key={String(r[0])} type="button" className={`os-list-item ${selected === r[0] ? "is-active" : ""}`} onClick={() => setSelected(String(r[0]))}>
              {String(r[0])} · {p?.name}
              <div className="os-dim text-[11px]">taken {fmt(String(r[2]))}</div>
            </button>
          );
        })}
      </nav>
      <article className="os-scroll p-5">
        <div className="os-dim text-[11px] tracking-widest mb-1">TRANSCRIPT · REF {String(row[0])}</div>
        <div className="os-h">{person?.name.toUpperCase()}</div>
        <div className="os-dim mb-3">
          {person?.occupation} · person_id {String(row[1])}
        </div>
        <table className="os-table mb-4" style={{ width: "auto" }}>
          <tbody>
            <tr><td className="os-dim">CLAIMED LOCATION</td><td>{String(row[3])}</td></tr>
            <tr><td className="os-dim">CLAIMED FROM</td><td>{String(row[4])}</td></tr>
            <tr><td className="os-dim">CLAIMED TO</td><td>{String(row[5])}</td></tr>
            <tr><td className="os-dim">TAKEN AT</td><td>{String(row[2])}</td></tr>
          </tbody>
        </table>
        <p className="leading-[1.75] max-w-[66ch] text-[14.5px]">“{String(row[6])}”</p>
        <hr className="os-rule" />
        <div className="os-dim text-[12px]">
          Statements are also available to the SQL terminal as table <span className="os-bright">witness_statements</span>. Compare the claimed
          times against the door register.
        </div>
      </article>
    </div>
  );
}
