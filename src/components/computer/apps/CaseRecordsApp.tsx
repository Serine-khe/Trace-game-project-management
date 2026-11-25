"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/game/GameContext";
import { api } from "@/lib/api";
import type { TableSchema } from "@/game/types";

export function CaseRecordsApp() {
  const { caseDef, dispatch, openApp } = useGame();
  const [schema, setSchema] = useState<TableSchema[] | null>(null);
  const [selected, setSelected] = useState("access_logs");

  useEffect(() => {
    let alive = true;
    api.getSchema(caseDef.id).then((s) => alive && setSchema(s));
    return () => {
      alive = false;
    };
  }, [caseDef.id]);

  const table = schema?.find((t) => t.name === selected);

  const query = (sql: string) => {
    dispatch({ type: "INJECT_SQL", sql });
    openApp("terminal");
  };

  return (
    <div className="absolute inset-0 grid grid-cols-[200px_1fr] max-sm:grid-cols-1">
      <nav className="os-scroll border-r border-[rgba(242,180,90,0.3)] max-sm:border-r-0 max-sm:border-b max-sm:max-h-[140px]" aria-label="Tables">
        <div className="px-3 py-2 os-dim text-[11px] tracking-widest">CASE {caseDef.number} · DATABASE</div>
        {schema?.map((t) => (
          <button key={t.name} type="button" className={`os-list-item ${selected === t.name ? "is-active" : ""}`} onClick={() => setSelected(t.name)}>
            ▤ {t.name}
            <div className="os-dim text-[11px]">
              {t.label} · {t.rowCount} rows
            </div>
          </button>
        ))}
      </nav>
      <div className="os-scroll p-4">
        {!table ? (
          <div className="os-dim">Loading catalogue…</div>
        ) : (
          <>
            <div className="os-h">{table.label.toUpperCase()}</div>
            <div className="os-dim text-[12px] mb-2">
              TABLE <span className="os-bright">{table.name}</span> · {table.rowCount} records
            </div>
            <p className="mb-4 leading-relaxed max-w-[60ch]">{table.description}</p>
            <table className="os-table mb-4">
              <thead>
                <tr>
                  <th>COLUMN</th>
                  <th>TYPE</th>
                  <th>KEY</th>
                  <th>NOTES</th>
                </tr>
              </thead>
              <tbody>
                {table.columns.map((c) => (
                  <tr key={c.name}>
                    <td className="os-bright">{c.name}</td>
                    <td>{c.type}</td>
                    <td>{c.key === "PK" ? "PRIMARY" : c.key === "FK" ? `→ ${c.references}` : ""}</td>
                    <td className="os-dim">{c.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="os-btn os-btn--primary" onClick={() => query(`SELECT *\nFROM ${table.name}\nLIMIT 10;`)}>
                ▶ Open in SQL Terminal
              </button>
              <button type="button" className="os-btn" onClick={() => query(`SELECT COUNT(*) AS records\nFROM ${table.name};`)}>
                Count records
              </button>
            </div>
            <hr className="os-rule" />
            <div className="os-dim text-[12px] leading-relaxed">
              Relationships: access_logs.person_id, witness_statements.person_id and transactions.authorized_by all refer to persons.person_id.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
