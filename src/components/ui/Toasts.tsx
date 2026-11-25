"use client";

import { useEffect, useRef } from "react";
import { useGame, type Toast } from "@/game/GameContext";
import { CATEGORY_LABEL } from "@/components/notebook/clueMeta";

function ToastItem({ toast, computer, onDone }: { toast: Toast; computer: boolean; onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const t = window.setTimeout(() => done.current(), 5200);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className={`toast ${computer ? "toast--computer" : ""}`} role="status" onClick={onDone}>
      <div className="toast__kicker">
        {computer ? "◆ " : ""}NEW EVIDENCE · {CATEGORY_LABEL[toast.clue.category].toUpperCase()}
      </div>
      <div className="toast__title">{toast.clue.title}</div>
      <div className="text-[12.5px] opacity-80 leading-snug mt-0.5">Noted in your notebook.</div>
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
