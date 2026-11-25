"use client";

import type { CSSProperties, ReactNode } from "react";

interface DeskObjectProps {
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  z?: number;
  unread?: boolean;
  onActivate?: () => void;
  children: ReactNode;
  extra?: ReactNode;
  decorative?: boolean;
}

/** A physical object on the desk. Interactive objects are real buttons (Tab + Enter work). */
export function DeskObject({ label, sublabel, x, y, w, h, rotate = 0, z = 1, unread, onActivate, children, extra, decorative }: DeskObjectProps) {
  const style = { left: x, top: y, width: w, height: h, zIndex: z, "--rot": `${rotate}deg` } as CSSProperties;
  if (decorative) {
    return (
      <div className="desk-object desk-object--static" style={style} aria-hidden>
        <div className="desk-object__art">{children}</div>
      </div>
    );
  }
  return (
    <button type="button" className="desk-object" style={style} onClick={onActivate} aria-label={sublabel ? `${label}: ${sublabel}` : label}>
      <span className="desk-object__art">{children}</span>
      {extra}
      {unread && <span className="desk-pin" aria-hidden />}
      <span className="desk-label">
        {label}
        {sublabel && <small>{sublabel}</small>}
      </span>
    </button>
  );
}
