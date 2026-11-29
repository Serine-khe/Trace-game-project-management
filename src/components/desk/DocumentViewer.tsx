"use client";

import { useEffect } from "react";
import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { FennecArt } from "./DeskArt";

export function DocumentViewer({ id }: { id: string }) {
  const { caseDef, closeOverlay, readItem } = useGame();
  const doc = caseDef.documents.find((d) => d.id === id);

  useEffect(() => {
    if (doc) readItem(doc.id, doc.grants);
  }, [doc, readItem]);

  if (!doc) return null;

  const fennec = doc.fennec && (
    <span className="paper-fennec" aria-hidden>
      <FennecArt />
    </span>
  );

  if (doc.kind === "receipt") {
    return (
      <Overlay label={doc.title} onClose={closeOverlay}>
        <article className="paper receipt">
          {fennec}
          <div className="receipt__head">{doc.header}</div>
          <div className="receipt__meta">
            {doc.meta.map((m) => (
              <div key={m.label}>
                {m.label} · {m.value}
              </div>
            ))}
          </div>
          {doc.body.map((p, i) => (
            <p key={i} className={i === 0 ? "receipt__line" : "handwriting text-[24px] leading-tight mt-4"}>
              {p}
            </p>
          ))}
        </article>
      </Overlay>
    );
  }

  if (doc.kind === "message") {
    return (
      <Overlay label={doc.title} onClose={closeOverlay}>
        <div className="paper message-slip">
          <div
            className="-mx-[30px] -mt-[28px] mb-5 px-6 py-3 text-center tracking-[0.25em]"
            style={{ background: "#c9554a", color: "#fbe9e3", fontFamily: "var(--font-typewriter)" }}
          >
            {doc.header}
          </div>
          <dl className="typed-meta">
            {doc.meta.map((m) => (
              <div key={m.label} className="contents">
                <dt>{m.label}</dt>
                <dd className="handwriting text-[22px] leading-6">{m.value}</dd>
              </div>
            ))}
          </dl>
          <div className="border-t border-[rgba(90,40,30,0.3)] pt-3">
            {doc.body.map((p, i) => (
              <p key={i} className="handwriting text-[23px] leading-[1.3] mb-3">
                {p}
              </p>
            ))}
          </div>
          {doc.signature && <div className="handwriting text-[26px] text-right">{doc.signature}</div>}
        </div>
      </Overlay>
    );
  }

  return (
    <Overlay label={doc.title} onClose={closeOverlay}>
      <article className="paper paper--sheet" style={{ ["--paper-rot" as string]: doc.kind === "memo" ? "0.6deg" : "-0.8deg" }}>
        <div className="typed-header">{doc.header}</div>
        <dl className="typed-meta">
          {doc.meta.map((m) => (
            <div key={m.label} className="contents">
              <dt>{m.label}:</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
        <hr className="border-0 border-t border-dashed border-[rgba(43,34,25,0.5)] mb-5" />
        {doc.body.map((p, i) => (
          <p key={i} className="mb-4" style={{ textIndent: doc.kind === "memo" ? "2.5em" : 0 }}>
            {p}
          </p>
        ))}
        <div className="flex justify-between items-end mt-10 gap-4 flex-wrap">
          {doc.stamp ? (
            <span className="stamp text-[13px]">{doc.stamp}</span>
          ) : (
            <span />
          )}
          {doc.signature && <div className="handwriting text-[32px]">{doc.signature}</div>}
        </div>
      </article>
    </Overlay>
  );
}
