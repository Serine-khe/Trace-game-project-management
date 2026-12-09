"use client";

import { CASE_IDS } from "@/game/cases";
import { useMemo, useState, type ReactNode } from "react";
import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { api } from "@/lib/api";
import { tx } from "@/game/i18n";
import { sfx } from "@/lib/sfx";
import type { ClueCategory, ConclusionResult } from "@/game/types";
import { CATEGORY_KEY, proofSlots } from "./clueMeta";

type Proofs = Partial<Record<ClueCategory, string>>;

function Legend({ n, children }: { n: number; children: ReactNode }) {
  return (
    <legend className="text-[17px] tracking-[0.12em] mb-2" style={{ fontFamily: "var(--font-typewriter)" }}>
      {n}. {children}
    </legend>
  );
}

export function CaseConclusion() {
  const { caseDef, lang, state, dispatch, closeOverlay, openOverlay, clueById, t } = useGame();
  const [suspectId, setSuspectId] = useState<number | null>(null);
  const [windowId, setWindowId] = useState<string | null>(null);
  const [proofs, setProofs] = useState<Proofs>({});
  const [extra, setExtra] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ConclusionResult | null>(state.solved ? state.lastConclusion : null);

  const slots = proofSlots(caseDef);
  const nextCase = CASE_IDS[CASE_IDS.indexOf(caseDef.id) + 1];
  const suspects = caseDef.persons.filter((p) => p.suspect !== false || p.inAnswer);
  const found = useMemo(
    () =>
      Object.keys(state.discovered)
        .map((id) => clueById(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [state.discovered, clueById],
  );

  // Choosing a suspect brings the clues the player put on the board for them.
  const chooseSuspect = (id: number) => {
    setSuspectId(id);
    setProofs({ ...(state.board[id] ?? {}) });
  };

  const canSubmit = suspectId !== null && windowId !== null && slots.every((s) => proofs[s]) && !submitting;

  const submit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    sfx.paper();
    const evidenceIds = [...new Set([...slots.map((s) => proofs[s]!), ...(extra ? [extra] : [])])];
    const usedFullHint = caseDef.hints.slice(0, state.hintsUsed).some((h) => h.sql);
    const r = await api.submitConclusion(
      caseDef.id,
      { suspectId: suspectId!, windowId: windowId!, evidenceIds, explanation: "", usedFullHint },
      Object.keys(state.discovered),
    );
    setSubmitting(false);
    setResult(r);
    dispatch({ type: "CONCLUDE", result: r });
    sfx.stamp();
  };

  if (result) {
    const solved = result.verdict === "solved";
    return (
      <Overlay label={t("answerTitle")} onClose={closeOverlay}>
        <article className="paper paper--sheet">
          <div className="typed-header">{t("bureau")}</div>
          <div className="flex justify-center my-4">
            <span className="stamp text-[22px]" style={{ color: solved ? "#2f5d2f" : undefined, borderColor: solved ? "#2f5d2f" : undefined }}>
              {solved ? t("solvedStamp") : t("wrongStamp")}
            </span>
          </div>
          {solved && result.stars && (
            <div className="text-center text-[34px] leading-none mb-3" role="img" aria-label={`${result.stars} / 3`}>
              {"★".repeat(result.stars)}
              <span className="opacity-30">{"★".repeat(3 - result.stars)}</span>
            </div>
          )}
          <h1 className="text-[22px] text-center mb-5">{tx(result.headline, lang)}</h1>
          {result.feedback.map((f, i) => (
            <p key={i} className="mb-3">
              {tx(f, lang)}
            </p>
          ))}

          {solved && caseDef.ending && (
            <div className="newspaper mt-8" style={{ transform: "rotate(-0.8deg)" }}>
              <div className="newspaper__head">{t("theEnd")}</div>
              {caseDef.ending.map((p, i) => (
                <p key={i} className="text-[15px] leading-relaxed mb-2" style={{ fontFamily: "var(--font-bask)" }}>
                  {p}
                </p>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-3 mt-8">
            {!solved && (
              <button type="button" className="paper-btn paper-btn--solid" onClick={() => setResult(null)}>
                {t("tryAgain")}
              </button>
            )}
            <button type="button" className="paper-btn" onClick={() => openOverlay({ type: "notebook" })}>
              {t("backNotebook")}
            </button>
            {solved && nextCase && (
              <button type="button" className="paper-btn paper-btn--solid" onClick={() => (window.location.search = `?case=${nextCase}`)}>
                {t("nextCase")}
              </button>
            )}
          </div>
        </article>
      </Overlay>
    );
  }

  const clueSelect = (id: string, value: string, onChange: (v: string) => void) => (
    <select id={id} className="clue-select" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{t("none")}</option>
      {found.map((c) => (
        <option key={c.id} value={c.id}>
          {c.title}
        </option>
      ))}
    </select>
  );

  return (
    <Overlay label={t("answerTitle")} onClose={closeOverlay}>
      <form
        className="paper paper--sheet"
        style={{ maxWidth: 820, width: "min(820px, 100%)" }}
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="typed-header">
          {t("answerTitle")} · {caseDef.title.toUpperCase()}
        </div>

        <fieldset className="mb-6">
          <Legend n={1}>{t("qWho")}</Legend>
          <div className="grid sm:grid-cols-2 gap-x-4">
            {suspects.map((p) => (
              <label key={p.id} className="form-option">
                <input type="radio" name="suspect" checked={suspectId === p.id} onChange={() => chooseSuspect(p.id)} />
                <span>
                  {p.name} <span className="opacity-60 text-[13px]">· {p.occupation}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-6">
          <Legend n={2}>{caseDef.conclusion.question}</Legend>
          <div className="grid sm:grid-cols-2 gap-x-4">
            {caseDef.conclusion.windows.map((w) => (
              <label key={w.id} className="form-option">
                <input type="radio" name="window" checked={windowId === w.id} onChange={() => setWindowId(w.id)} />
                <span>{w.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-6">
          <Legend n={3}>{t("qProof")}</Legend>
          <p className="text-[13px] opacity-75 mb-2">{found.length ? t("qProofTip") : t("noClues")}</p>
          {slots.map((slot) => (
            <div key={slot} className="mb-3">
              <label htmlFor={`proof-${slot}`} className="block font-bold mb-1">
                {t(CATEGORY_KEY[slot])}
              </label>
              {clueSelect(`proof-${slot}`, proofs[slot] ?? "", (v) => setProofs((p) => ({ ...p, [slot]: v || undefined })))}
            </div>
          ))}
          <div>
            <label htmlFor="proof-extra" className="block mb-1 opacity-80">
              {t("qExtra")}
            </label>
            {clueSelect("proof-extra", extra, setExtra)}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="paper-btn paper-btn--solid" disabled={!canSubmit}>
            {submitting ? t("sending") : t("send")}
          </button>
          {!canSubmit && !submitting && <span className="text-[13px] opacity-70">{t("needMore")}</span>}
        </div>
      </form>
    </Overlay>
  );
}
