"use client";

import { useMemo, useState } from "react";
import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { api } from "@/lib/api";
import { sfx } from "@/lib/sfx";
import type { ConclusionResult } from "@/game/types";
import { CATEGORY_LABEL, CATEGORY_ORDER } from "./clueMeta";

export function CaseConclusion() {
  const { caseDef, state, dispatch, closeOverlay, openOverlay, clueById } = useGame();
  const [suspectId, setSuspectId] = useState<number | null>(null);
  const [windowId, setWindowId] = useState<string | null>(null);
  const [evidence, setEvidence] = useState<Set<string>>(new Set());
  const [explanation, setExplanation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ConclusionResult | null>(state.solved ? state.lastConclusion : null);

  const discovered = useMemo(
    () =>
      Object.keys(state.discovered)
        .map((id) => clueById(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [state.discovered, clueById],
  );

  const toggle = (id: string) =>
    setEvidence((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const canSubmit = suspectId !== null && windowId !== null && evidence.size > 0 && !submitting;

  const submit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    sfx.paper();
    const r = await api.submitConclusion(
      caseDef.id,
      { suspectId: suspectId!, windowId: windowId!, evidenceIds: [...evidence], explanation },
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
      <Overlay label="Report outcome" onClose={closeOverlay}>
        <article className="paper paper--sheet">
          <div className="typed-header">OFFICE OF THE DISTRICT ATTORNEY · BAYPORT COUNTY</div>
          <div className="flex justify-center my-4">
            <span className="stamp text-[22px]" style={{ color: solved ? "#2f5d2f" : undefined, borderColor: solved ? "#2f5d2f" : undefined }}>
              {solved ? `Filed · ${result.rating} case` : "Returned"}
            </span>
          </div>
          <h1 className="text-[22px] text-center mb-5">{result.headline}</h1>
          {result.feedback.map((f, i) => (
            <p key={i} className="mb-3">
              {f}
            </p>
          ))}

          {solved && (
            <div className="newspaper mt-8" style={{ transform: "rotate(-0.8deg)" }}>
              <div className="newspaper__mast">The Bayport Evening Herald</div>
              <div className="text-[11px] flex justify-between border-b border-[#1c1712] py-1" style={{ fontFamily: "var(--font-bask)" }}>
                <span>THURSDAY, JUNE 19, 1952</span>
                <span>FINAL EDITION · 5¢</span>
              </div>
              <div className="newspaper__head">Shipping Executive Held in Ledger Theft</div>
              <p className="text-[13.5px] leading-snug" style={{ fontFamily: "var(--font-bask)", columnCount: 2, columnGap: 18 }}>
                Victor Hale, 38, assistant comptroller of Whitmore &amp; Crane Shipping Co., was booked last night on charges of grand
                larceny and embezzlement after detectives traced a missing company ledger to his Larkin Avenue garage. Police say the
                book recorded $18,400 in payments to a vendor that existed only on paper. A building register placed Hale at the
                scene less than an hour after he claimed to have gone home for the night.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 mt-8">
            {!solved && (
              <button type="button" className="paper-btn paper-btn--solid" onClick={() => setResult(null)}>
                Revise the report
              </button>
            )}
            <button type="button" className="paper-btn" onClick={() => openOverlay({ type: "notebook" })}>
              Back to notebook
            </button>
            {solved && (
              <button type="button" className="paper-btn" onClick={() => setResult(null)}>
                File a different report
              </button>
            )}
          </div>
        </article>
      </Overlay>
    );
  }

  return (
    <Overlay label="Report to the District Attorney" onClose={closeOverlay}>
      <form
        className="paper paper--sheet"
        style={{ maxWidth: 820, width: "min(820px, 100%)" }}
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="typed-header">BAYPORT P.D. · DETECTIVE'S REPORT TO THE DISTRICT ATTORNEY · CASE {caseDef.number}</div>

        <fieldset className="mb-6">
          <legend className="text-[17px] tracking-[0.12em] mb-2" style={{ fontFamily: "var(--font-typewriter)" }}>
            1. Who removed the ledger?
          </legend>
          <div className="grid sm:grid-cols-2 gap-x-4">
            {caseDef.persons.map((p) => (
              <label key={p.id} className="form-option">
                <input type="radio" name="suspect" checked={suspectId === p.id} onChange={() => setSuspectId(p.id)} />
                <span>
                  {p.name} <span className="opacity-60 text-[13px]">· {p.occupation}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-6">
          <legend className="text-[17px] tracking-[0.12em] mb-2" style={{ fontFamily: "var(--font-typewriter)" }}>
            2. {caseDef.conclusion.question}
          </legend>
          <div className="grid sm:grid-cols-2 gap-x-4">
            {caseDef.conclusion.windows.map((w) => (
              <label key={w.id} className="form-option">
                <input type="radio" name="window" checked={windowId === w.id} onChange={() => setWindowId(w.id)} />
                <span>{w.label}, Saturday 14 June</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="mb-6">
          <legend className="text-[17px] tracking-[0.12em] mb-1" style={{ fontFamily: "var(--font-typewriter)" }}>
            3. Evidence submitted
          </legend>
          <p className="text-[13px] opacity-75 mb-2">
            Cite what proves your case: opportunity, a lie, a motive. You can only cite what's in your notebook.
          </p>
          {discovered.length === 0 && (
            <p className="italic opacity-80">Your notebook is empty. You'll need evidence before the DA will read this.</p>
          )}
          {CATEGORY_ORDER.map((cat) => {
            const list = discovered.filter((c) => c.category === cat);
            if (!list.length) return null;
            return (
              <div key={cat} className="mb-2">
                <div className="text-[12px] tracking-[0.18em] opacity-70 mt-2" style={{ fontFamily: "var(--font-typewriter)" }}>
                  {CATEGORY_LABEL[cat].toUpperCase()}
                </div>
                {list.map((c) => (
                  <label key={c.id} className="form-option">
                    <input type="checkbox" checked={evidence.has(c.id)} onChange={() => toggle(c.id)} />
                    <span>
                      <strong>{c.title}</strong>
                      <span className="block text-[13px] opacity-75 leading-snug">{c.detail}</span>
                    </span>
                  </label>
                ))}
              </div>
            );
          })}
        </fieldset>

        <fieldset className="mb-6">
          <legend className="text-[17px] tracking-[0.12em] mb-2" style={{ fontFamily: "var(--font-typewriter)" }}>
            4. Detective's summary <span className="opacity-60 text-[13px]">(optional)</span>
          </legend>
          <textarea
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            rows={4}
            className="w-full p-3 text-[15px] bg-transparent"
            style={{ border: "1px solid rgba(43,34,25,0.4)", fontFamily: "var(--font-courier)" }}
            placeholder="In your own words: what happened that night?"
          />
        </fieldset>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="paper-btn paper-btn--solid" disabled={!canSubmit}>
            {submitting ? "Sending to the DA…" : "Sign & submit report"}
          </button>
          {!canSubmit && !submitting && (
            <span className="text-[13px] opacity-70">Choose a suspect, a time, and at least one piece of evidence.</span>
          )}
        </div>
      </form>
    </Overlay>
  );
}
