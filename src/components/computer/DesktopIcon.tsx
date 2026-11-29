"use client";

import { useGame, type AppId } from "@/game/GameContext";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export function AppGlyph({ id }: { id: AppId }) {
  switch (id) {
    case "people":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <rect x="5" y="8" width="38" height="32" {...S} />
          <circle cx="18" cy="21" r="5" {...S} />
          <path d="M10 34 q8 -9 16 0" {...S} />
          <path d="M29 18 H38 M29 24 H38 M29 30 H35" {...S} />
        </svg>
      );
    case "terminal":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <rect x="4" y="8" width="40" height="30" {...S} />
          <path d="M11 17 L18 22 L11 27" {...S} />
          <path d="M22 28 H32" {...S} />
          <path d="M16 43 H32" {...S} />
        </svg>
      );
    case "clues":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path d="M8 6 H36 Q40 6 40 10 V42 H12 Q8 42 8 38 Z" {...S} />
          <path d="M14 6 V42" {...S} />
          <path d="M20 16 H34 M20 22 H34 M20 28 H30" {...S} />
        </svg>
      );
  }
}

interface Props {
  id: AppId;
  label: string;
  badge?: number;
  onOpen: () => void;
}

const PIXEL_ICON: Record<AppId, string> = {
  people: "/art/os/icon-persons.svg",
  terminal: "/art/os/icon-terminal.svg",
  clues: "/art/os/icon-clues.svg",
};

/** Figma icon set: pixel icons drawn on a 16x16 grid. */
export function PixelIcon({ id, size }: { id: AppId; size: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={PIXEL_ICON[id]} alt="" width={size} height={size} className="pixel-icon" draggable={false} />;
}

export function DesktopIcon({ id, label, badge, onOpen }: Props) {
  const { t } = useGame();
  return (
    <button type="button" className="os-icon" onClick={onOpen} aria-label={t("openApp", { app: label })}>
      <PixelIcon id={id} size={48} />
      {badge ? <span className="os-icon__badge">{badge}</span> : null}
      <span className="os-icon__label">{label}</span>
    </button>
  );
}
