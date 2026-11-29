"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useGame } from "@/game/GameContext";

interface OverlayProps {
  label: string;
  onClose: () => void;
  closeText?: string;
  children: ReactNode;
}

/** Modal layer for physical documents. Esc or the backdrop returns to the desk. */
export function Overlay({ label, onClose, closeText, children }: OverlayProps) {
  const { state, t } = useGame();
  closeText ??= state.view === "desk" ? t("backToDesk") : t("close");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button ref={closeRef} type="button" className="overlay__close" onClick={onClose}>
        ✕ {closeText} <span className="opacity-60">[Esc]</span>
      </button>
      {children}
    </div>
  );
}
