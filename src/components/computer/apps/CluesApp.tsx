"use client";

import { useGame } from "@/game/GameContext";
import { CATEGORY_KEY, CATEGORY_ORDER, sourceKey } from "@/components/notebook/clueMeta";

export function CluesApp() {
  const { caseDef, state, clueById, openOverlay, t } = useGame();
  const entries = Object.entries(state.discovered)
    .map(([id, d]) => ({ id, d, clue: clueById(id) }))
    .filter((e) => e.clue);

  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="os-scroll flex-1 p-4">
        <div className="os-h">{t("appClues")}</div>
        <div className="os-dim mb-3">{t("cluesFound", { n: entries.length, total: caseDef.clues.length })}</div>
        {entries.length === 0 && <p className="os-dim leading-relaxed">{t("noClues")}</p>}
        {CATEGORY_ORDER.map((cat) => {
          const list = entries.filter((e) => e.clue!.category === cat);
          if (!list.length) return null;
          return (
            <section key={cat} className="mb-4">
              <div className="os-bright text-[12px] tracking-widest border-b border-[rgba(242,180,90,0.3)] pb-1 mb-2">{t(CATEGORY_KEY[cat]).toUpperCase()}</div>
              {list.map(({ id, d, clue }) => (
                <div key={id} className="mb-3">
                  <div>◆ {clue!.title}</div>
                  <div className="os-dim text-[12.5px] pl-4 leading-relaxed">
                    {clue!.detail} <span className="opacity-80">[{t(sourceKey(d.source, caseDef))}]</span>
                  </div>
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <div className="flex gap-2 p-3 border-t border-[rgba(242,180,90,0.3)] flex-wrap">
        <button type="button" className="os-btn os-btn--primary" onClick={() => openOverlay({ type: "notebook" })}>
          {t("openNotebook")}
        </button>
      </div>
    </div>
  );
}
