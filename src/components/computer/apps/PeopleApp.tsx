"use client";

import { useEffect, useState } from "react";
import { useGame, type SuspectMark } from "@/game/GameContext";
import type { UIKey } from "@/game/i18n";
import { Mugshot } from "./Mugshot";

const MARKS: { id: SuspectMark; key: UIKey }[] = [
  { id: "unknown", key: "markUnknown" },
  { id: "suspect", key: "markSuspect" },
  { id: "cleared", key: "markCleared" },
];

export function PeopleApp() {
  const { caseDef, state, dispatch, readItem, t } = useGame();
  const suspects = caseDef.persons.filter((p) => p.suspect !== false);
  const others = caseDef.persons.filter((p) => p.suspect === false);
  const [selected, setSelected] = useState(suspects[0].id);
  const person = caseDef.persons.find((p) => p.id === selected)!;
  const mark = state.suspectMarks[person.id] ?? "unknown";

  useEffect(() => {
    readItem(`person:${person.id}`, person.grants);
  }, [readItem, person.id, person.grants]);

  const row = (p: (typeof caseDef.persons)[number]) => {
    const m = state.suspectMarks[p.id];
    return (
      <button key={p.id} type="button" className={`os-list-item ${selected === p.id ? "is-active" : ""}`} onClick={() => setSelected(p.id)}>
        {p.name}
        {m === "suspect" ? " ◉" : m === "cleared" ? " ✓" : ""}
        <div className="os-dim text-[11px]">{p.occupation}</div>
      </button>
    );
  };

  return (
    <div className="absolute inset-0 grid grid-cols-[200px_1fr] max-sm:grid-cols-1">
      <nav className="os-scroll border-r border-[rgba(242,180,90,0.3)] max-sm:max-h-[150px] max-sm:border-r-0 max-sm:border-b" aria-label={t("appPeople")}>
        <div className="px-3 py-2 os-dim text-[11px] tracking-widest">{t("suspects")}</div>
        {suspects.map(row)}
        {others.length > 0 && <div className="px-3 pt-4 pb-2 os-dim text-[11px] tracking-widest">{t("otherPeople")}</div>}
        {others.map(row)}
      </nav>
      <div className="os-scroll p-5">
        <div className="grid grid-cols-[150px_1fr] gap-6 max-md:grid-cols-1">
          <div className="max-w-[150px]">
            {/* ID photo: public/art/people/<case id>-<person id>.webp (drawn portrait if missing) */}
            <Mugshot key={`${caseDef.id}-${person.id}`} person={person} photo={`/art/people/${caseDef.id}-${person.id}.webp`} />
          </div>
          <div>
            <div className="os-h">{person.name.toUpperCase()}</div>
            <table className="os-table my-3" style={{ width: "auto" }}>
              <tbody>
                <tr><td className="os-dim">{t("number")}</td><td>{person.id}</td></tr>
                <tr><td className="os-dim">{t("job")}</td><td>{person.occupation}</td></tr>
                <tr><td className="os-dim">{t("age")}</td><td>{person.age}</td></tr>
              </tbody>
            </table>
            {person.known.map((k, i) => (
              <p key={i} className="os-dim">{k}</p>
            ))}
          </div>
        </div>
        {person.says && (
          <blockquote className="says">
            <div className="os-dim text-[11px] tracking-widest mb-1">{t("says")}</div>
            {person.says}
          </blockquote>
        )}
        {person.suspect !== false && (
          <div className="flex flex-wrap gap-2 items-center">
            <span className="os-dim text-[12px]">{t("whatYouThink")}</span>
            {MARKS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`os-btn ${mark === m.id ? "os-btn--primary" : ""}`}
                aria-pressed={mark === m.id}
                onClick={() => dispatch({ type: "MARK_SUSPECT", personId: person.id, mark: m.id })}
              >
                {t(m.key)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
