"use client";

import { useGame } from "@/game/GameContext";
import type { CellValue } from "@/game/types";

interface Props {
  columns: string[];
  rows: CellValue[][];
  highlightRows: number[];
}

export function QueryResults({ columns, rows, highlightRows }: Props) {
  const { t } = useGame();
  const hits = new Set(highlightRows);
  // Wrap any column that holds long prose (e.g. witness statements).
  const wrapCols = new Set(
    columns.map((_, ci) => ci).filter((ci) => rows.some((r) => typeof r[ci] === "string" && (r[ci] as string).length > 60)),
  );

  if (columns.length === 0) {
    return <div className="p-4 os-dim">{t("noColumns")}</div>;
  }

  return (
    <table className="results-table" aria-label={t("resultsLabel")}>
      <thead>
        <tr>
          <th aria-label="#" className="text-right">#</th>
          {columns.map((c, i) => (
            <th key={i}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={columns.length + 1} className="os-dim" style={{ padding: "14px 12px" }}>
              {t("rowsN", { n: 0 })}
            </td>
          </tr>
        ) : (
          rows.map((r, ri) => (
            <tr key={ri} className={hits.has(ri) ? "is-hit" : undefined}>
              <td className="rownum">{hits.has(ri) ? "◆" : ri + 1}</td>
              {r.map((cell, ci) => (
                <td
                  key={ci}
                  className={[typeof cell === "number" ? "num" : "", wrapCols.has(ci) ? "wrap" : ""].join(" ")}
                  title={typeof cell === "string" && cell.length > 40 ? cell : undefined}
                >
                  {cell === null ? <span className="null">NULL</span> : typeof cell === "number" && !Number.isInteger(cell) ? cell.toFixed(2) : String(cell)}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
