"use client";

import { useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { useGame, type WindowState } from "@/game/GameContext";

interface Props {
  win: WindowState;
  title: string;
  focused: boolean;
  bounds: { w: number; h: number };
  children: ReactNode;
}

const MIN_W = 320;
const MIN_H = 220;

/** A draggable, resizable window inside the CRT desktop. Position is committed on release. */
export function ApplicationWindow({ win, title, focused, bounds, children }: Props) {
  const { dispatch, t } = useGame();
  const [live, setLive] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const start = useRef<{ px: number; py: number; x: number; y: number; w: number; h: number; mode: "move" | "resize" } | null>(null);

  const clamp = (x: number, y: number, w: number) => ({
    x: Math.min(Math.max(x, -(w - 90)), bounds.w - 90),
    y: Math.min(Math.max(y, 0), bounds.h - 32),
  });

  const begin = (e: RPointerEvent, mode: "move" | "resize") => {
    if (win.maximized || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button") && mode === "move") return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    start.current = { px: e.clientX, py: e.clientY, x: win.x, y: win.y, w: win.w, h: win.h, mode };
    dispatch({ type: "FOCUS_WINDOW", id: win.id });
  };

  const move = (e: RPointerEvent) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.px;
    const dy = e.clientY - s.py;
    if (s.mode === "move") {
      const p = clamp(s.x + dx, s.y + dy, s.w);
      setLive({ x: p.x, y: p.y, w: s.w, h: s.h });
    } else {
      setLive({
        x: s.x,
        y: s.y,
        w: Math.max(MIN_W, Math.min(s.w + dx, bounds.w - s.x)),
        h: Math.max(MIN_H, Math.min(s.h + dy, bounds.h - s.y)),
      });
    }
  };

  const end = () => {
    const s = start.current;
    start.current = null;
    if (!s || !live) return;
    if (s.mode === "move") dispatch({ type: "MOVE_WINDOW", id: win.id, x: live.x, y: live.y });
    else dispatch({ type: "RESIZE_WINDOW", id: win.id, w: live.w, h: live.h });
    setLive(null);
  };

  const geo = live ?? win;
  if (win.minimized) return null;

  return (
    <section
      className={`os-window ${focused ? "is-focused" : ""} ${win.maximized ? "is-max" : ""}`}
      style={{ left: geo.x, top: geo.y, width: geo.w, height: geo.h, zIndex: win.z }}
      onPointerDown={() => !focused && dispatch({ type: "FOCUS_WINDOW", id: win.id })}
      role="dialog"
      aria-label={title}
    >
      <header
        className="os-titlebar"
        onPointerDown={(e) => begin(e, "move")}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest("button")) dispatch({ type: "TOGGLE_MAXIMIZE", id: win.id });
        }}
      >
        <div className="os-titlebar__title">
          <span>{title}</span>
        </div>
        <button type="button" className="os-winbtn" aria-label={t("minimize")} onClick={() => dispatch({ type: "MINIMIZE", id: win.id })}>
          <img src="/art/os/glyph-min.svg" alt="" width={16} height={16} />
        </button>
        <button type="button" className="os-winbtn" aria-label={win.maximized ? t("restore") : t("maximize")} onClick={() => dispatch({ type: "TOGGLE_MAXIMIZE", id: win.id })}>
          <img src="/art/os/glyph-max.svg" alt="" width={16} height={16} />
        </button>
        <button type="button" className="os-winbtn" aria-label={t("closeWindow")} onClick={() => dispatch({ type: "CLOSE_WINDOW", id: win.id })}>
          <img src="/art/os/glyph-close.svg" alt="" width={16} height={16} />
        </button>
      </header>
      <div className="os-window__body">{children}</div>
      {!win.maximized && (
        <div className="os-resize" onPointerDown={(e) => begin(e, "resize")} onPointerMove={move} onPointerUp={end} onPointerCancel={end} aria-hidden />
      )}
    </section>
  );
}
