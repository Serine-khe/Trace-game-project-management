"use client";

import type { AppId } from "@/game/GameContext";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export function AppGlyph({ id }: { id: AppId }) {
  switch (id) {
    case "records":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <rect x="8" y="5" width="32" height="38" {...S} />
          <path d="M8 18 H40 M8 31 H40" {...S} />
          <path d="M20 11 H28 M20 24 H28 M20 37 H28" {...S} />
        </svg>
      );
    case "persons":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <rect x="5" y="8" width="38" height="32" {...S} />
          <circle cx="18" cy="21" r="5" {...S} />
          <path d="M10 34 q8 -9 16 0" {...S} />
          <path d="M29 18 H38 M29 24 H38 M29 30 H35" {...S} />
        </svg>
      );
    case "statements":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path d="M11 5 H31 L39 13 V43 H11 Z" {...S} />
          <path d="M31 5 V13 H39" {...S} />
          <path d="M17 20 h4 q-2 4 -4 6 M25 20 h4 q-2 4 -4 6" {...S} />
          <path d="M17 33 H33 M17 38 H28" {...S} />
        </svg>
      );
    case "locations":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <rect x="5" y="9" width="38" height="30" {...S} />
          <path d="M5 24 H22 V39 M22 9 V17 M30 24 H43 M30 24 V30" {...S} />
          <circle cx="36" cy="16" r="3" {...S} />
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
    case "evidence":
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

export function DesktopIcon({ id, label, badge, onOpen }: Props) {
  return (
    <button type="button" className="os-icon" onClick={onOpen} aria-label={`Open ${label}`}>
      <AppGlyph id={id} />
      {badge ? <span className="os-icon__badge">{badge}</span> : null}
      <span>{label}</span>
    </button>
  );
}
