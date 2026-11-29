"use client";

import { useEffect } from "react";
import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";

export function CaseFileModal() {
  const { caseDef, closeOverlay, readItem, openOverlay, t } = useGame();
  const b = caseDef.briefing;

  useEffect(() => {
    readItem("briefing", b.grants);
  }, [readItem, b.grants]);

  const personName = (id: number) => caseDef.persons.find((p) => p.id === id)?.name;

  return (
    <Overlay label={`${t("caseFile")} ${b.caseNo}`} onClose={closeOverlay}>
      <div className="folder">
        <aside className="folder__left">
          <div className="index-card" style={{ transform: "rotate(-1deg)" }}>
            <h4>{t("suspects")}</h4>
            {b.personsOfInterest.map((p) => (
              <div key={p.personId}>
                <strong>{personName(p.personId)}</strong>
                <div className="opacity-80 -mt-0.5 mb-1 pl-3">{p.note}</div>
              </div>
            ))}
          </div>
          <button type="button" className="paper-btn mt-6 w-full" onClick={() => openOverlay({ type: "notebook" })}>
            {t("openNotebook")}
          </button>
        </aside>

        <article className="paper folder__doc">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="text-[12px] tracking-[0.2em]" style={{ fontFamily: "var(--font-typewriter)" }}>
              {t("bureau")}
            </div>
            <span className="stamp text-[15px]">{t("secret")}</span>
          </div>

          <h1 className="text-[30px] leading-tight mt-5 mb-1">{b.title}</h1>
          <div className="opacity-70 mb-2">{t("caseNo", { n: b.caseNo })}</div>
          <hr className="border-0 border-t-2 border-[var(--ink)] mb-4" />

          <dl className="typed-meta">
            <dt>{t("when")}</dt>
            <dd>{b.incidentDate}</dd>
            <dt>{t("where")}</dt>
            <dd>{b.location}</dd>
            <dt>{t("boss")}</dt>
            <dd>{b.supervisor}</dd>
          </dl>

          <h2 className="text-[17px] tracking-[0.14em] mt-6 mb-2">{t("theStory")}</h2>
          {b.summary.map((p, i) => (
            <p key={i} className="mb-3 text-[17px]">
              {p}
            </p>
          ))}

          <h2 className="text-[17px] tracking-[0.14em] mt-6 mb-2">{t("yourMission")}</h2>
          <p className="mb-6 font-bold text-[17px]">{b.objective}</p>

          <div className="handwriting text-[26px] text-right">{b.supervisor}</div>
        </article>
      </div>
    </Overlay>
  );
}
