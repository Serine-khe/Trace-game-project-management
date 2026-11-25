"use client";

import { useEffect } from "react";
import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { PhotoScene } from "./DeskArt";

export function CaseFileModal() {
  const { caseDef, closeOverlay, readItem, openOverlay } = useGame();
  const b = caseDef.briefing;

  useEffect(() => {
    readItem("briefing", b.grants);
  }, [readItem, b.grants]);

  const personName = (id: number) => caseDef.persons.find((p) => p.id === id);

  return (
    <Overlay label={`Case file ${b.caseNo}`} onClose={closeOverlay}>
      <div className="folder">
        <aside className="folder__left">
          <div className="paper photo-print" style={{ padding: "10px 10px 34px", animation: "none", transform: "rotate(-2deg)", width: "100%" }}>
            <div className="photo-print__img">
              <PhotoScene scene="cabinet" />
            </div>
            <div className="handwriting text-[18px] mt-1 text-center">Cabinet 4, as found</div>
          </div>

          <div className="index-card mt-6" style={{ transform: "rotate(1deg)" }}>
            <h4>PERSONS OF INTEREST</h4>
            {b.personsOfInterest.map((p) => {
              const person = personName(p.personId);
              return (
                <div key={p.personId}>
                  <strong>{person?.name}</strong> <span className="opacity-70">({p.personId})</span>
                  <div className="opacity-80 -mt-0.5 mb-1 pl-3">{p.note}</div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 text-[13px] leading-snug opacity-80">
            Full personnel, statements and the door register are on the records terminal.
          </div>
          <button type="button" className="paper-btn mt-3 w-full" onClick={() => openOverlay({ type: "notebook" })}>
            Open notebook →
          </button>
        </aside>

        <article className="paper folder__doc">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="text-[12px] tracking-[0.2em]" style={{ fontFamily: "var(--font-typewriter)" }}>
                BAYPORT POLICE DEPARTMENT
              </div>
              <div className="text-[12px] tracking-[0.15em] opacity-80">DETECTIVE BUREAU · CASE REPORT</div>
            </div>
            <span className="stamp text-[15px]">Confidential</span>
          </div>

          <h1 className="text-[30px] leading-tight mt-5 mb-1">
            Case No. {b.caseNo} · {b.title}
          </h1>
          <hr className="border-0 border-t-2 border-[var(--ink)] mb-4" />

          <dl className="typed-meta">
            <dt>INCIDENT</dt>
            <dd>{b.incidentDate}</dd>
            <dt>REPORTED</dt>
            <dd>{b.reported}</dd>
            <dt>LOCATION</dt>
            <dd>{b.location}</dd>
            <dt>DEPARTMENT</dt>
            <dd>{b.department}</dd>
            <dt>SUPERVISOR</dt>
            <dd>{b.supervisor}</dd>
            <dt>ASSIGNED</dt>
            <dd>You</dd>
          </dl>

          <h2 className="text-[17px] tracking-[0.14em] mt-6 mb-2">I. SUMMARY OF INCIDENT</h2>
          {b.summary.map((p, i) => (
            <p key={i} className="mb-3">
              {p}
            </p>
          ))}

          <h2 className="text-[17px] tracking-[0.14em] mt-6 mb-2">II. EVIDENCE ON HAND</h2>
          <ul className="list-none pl-0 mb-3">
            {b.initialEvidence.map((e, i) => (
              <li key={i} className="pl-5 -indent-5">
                ☐ {e}
              </li>
            ))}
          </ul>

          <h2 className="text-[17px] tracking-[0.14em] mt-6 mb-2">III. PERSONS OF INTEREST</h2>
          <p className="mb-3">
            {b.personsOfInterest
              .map((p) => {
                const person = personName(p.personId);
                return `${person?.name} (${person?.occupation}, badge ${p.personId})`;
              })
              .join("; ")}
            . Others in the building that day are listed in the personnel index.
          </p>

          <h2 className="text-[17px] tracking-[0.14em] mt-6 mb-2">IV. OBJECTIVE</h2>
          <p className="mb-6 font-bold">{b.objective}</p>

          <div className="flex justify-between items-end flex-wrap gap-4 mt-8">
            <div className="text-[13px] opacity-80">
              Lt. H. Calder, commanding
              <div className="handwriting text-[26px] -mt-1 opacity-100">H. Calder</div>
            </div>
            <span className="stamp text-[13px]" style={{ transform: "rotate(4deg)" }}>
              Received · Jun 16 1952
            </span>
          </div>
        </article>
      </div>
    </Overlay>
  );
}
