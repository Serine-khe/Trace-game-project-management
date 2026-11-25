"use client";

import { useGame } from "@/game/GameContext";
import { CATEGORY_LABEL, CATEGORY_ORDER, describeSource } from "@/components/notebook/clueMeta";

export function EvidenceApp() {
  const { caseDef, state, clueById, openOverlay } = useGame();
  const entries = Object.entries(state.discovered)
    .map(([id, d]) => ({ id, d, clue: clueById(id) }))
    .filter((e) => e.clue);

  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="os-scroll flex-1 p-4">
        <div className="os-h">CASE {caseDef.number} · EVIDENCE</div>
        <div className="os-dim mb-3">
          {entries.length} of {caseDef.clues.length} possible entries · copied to your notebook
        </div>
        {entries.length === 0 && (
          <p className="os-dim leading-relaxed">
            Nothing logged yet. Read the statements and question the records in the SQL Terminal. Facts that matter are logged here
            when you uncover them.
          </p>
        )}
        {CATEGORY_ORDER.map((cat) => {
          const list = entries.filter((e) => e.clue!.category === cat);
          if (!list.length) return null;
          return (
            <section key={cat} className="mb-4">
              <div className="os-bright text-[12px] tracking-widest border-b border-[rgba(242,180,90,0.3)] pb-1 mb-2">{CATEGORY_LABEL[cat].toUpperCase()}</div>
              {list.map(({ id, d, clue }) => (
                <div key={id} className="mb-3">
                  <div>◆ {clue!.title}</div>
                  <div className="os-dim text-[12.5px] pl-4 leading-relaxed">
                    {clue!.detail} <span className="opacity-80">[{describeSource(d.source, caseDef)}]</span>
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <div className="flex gap-2 p-3 border-t border-[rgba(242,180,90,0.3)] flex-wrap">
        <button type="button" className="os-btn" onClick={() => openOverlay({ type: "notebook" })}>
          Open notebook
        </button>
        <button type="button" className="os-btn os-btn--primary" onClick={() => openOverlay({ type: "conclusion" })}>
          {state.solved ? "Review filed report" : "File report to the DA"}
        </button>
      </div>
    </div>
  );
}
