"use client";

import { useEffect, useRef } from "react";
import { useGame, type Toast } from "@/game/GameContext";

function ToastItem({ toast, computer, onDone }: { toast: Toast; computer: boolean; onDone: () => void }) {
  const { clueById, t } = useGame();
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const timer = window.setTimeout(() => done.current(), 5200);
    return () => window.clearTimeout(timer);
  }, []);
  const clue = clueById(toast.clueId);
  if (!clue) return null;
  return (
    <div className={`toast ${computer ? "toast--computer" : ""}`} role="status" onClick={onDone}>
      <div className="toast__kicker">
        {computer ? "◆ " : ""}
        {t("newClueToast")}
      </div>
      <div className="toast__title">{clue.title}</div>
      <div className="text-[12.5px] opacity-80 leading-snug mt-0.5">{t("inNotebook")}</div>
    </div>
  );
}

export function Toasts() {
  const { toasts, dismissToast, state } = useGame();
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.slice(-4).map((t) => (
        <ToastItem key={t.id} toast={t} computer={state.view === "computer"} onDone={() => dismissToast(t.id)} />
      ))}
    </div>
  );
}
