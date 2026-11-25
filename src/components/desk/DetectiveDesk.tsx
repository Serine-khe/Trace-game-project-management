"use client";

import { useEffect, useRef, useState } from "react";
import { useGame } from "@/game/GameContext";
import { sfx } from "@/lib/sfx";
import { DeskObject } from "./DeskObject";
import {
  DeskSurface,
  FolderArt,
  KeyboardArt,
  LampArt,
  MagnifierArt,
  MemoArt,
  MessageSlipArt,
  MonitorArt,
  MouseArt,
  MugArt,
  NameplateArt,
  NotebookArt,
  PhoneArt,
  PhotoArt,
  ReportArt,
} from "./DeskArt";

const STAGE_W = 1600;
const STAGE_H = 1000;

const MUG_LINES = [
  "Cold. Like the trail.",
  "Third cup since six. Still tastes like the precinct.",
  "The coffee's gone. The case hasn't.",
];

const PHOTO_LAYOUT: Record<string, { x: number; y: number; rot: number; z: number }> = {
  "photo-building": { x: 40, y: 46, rot: -8, z: 3 },
  "photo-cabinet": { x: 250, y: 64, rot: 5, z: 4 },
  "photo-door": { x: 140, y: 214, rot: -2.5, z: 5 },
};

const DOC_LAYOUT: Record<string, { x: number; y: number; w: number; h: number; rot: number; z: number; sub: string }> = {
  report: { x: 56, y: 450, w: 300, h: 380, rot: -6, z: 6, sub: "Ptl. Kowalski · 15 June" },
  memo: { x: 270, y: 418, w: 290, h: 370, rot: 5, z: 7, sub: "Marlowe to Whitmore · 13 June" },
  message: { x: 318, y: 790, w: 210, h: 150, rot: -9, z: 8, sub: "From Sgt. Brennan" },
};

export function DetectiveDesk() {
  const { caseDef, state, dispatch, openOverlay } = useGame();
  const [scale, setScale] = useState(1);
  const [zooming, setZooming] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  const captionTimer = useRef<number | undefined>(undefined);
  const mugIdx = useRef(0);

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H) * 1.0);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => () => window.clearTimeout(captionTimer.current), []);

  const say = (text: string) => {
    setCaption(text);
    window.clearTimeout(captionTimer.current);
    captionTimer.current = window.setTimeout(() => setCaption(null), 3200);
  };

  const unread = (id: string) => !state.readItems.includes(id);
  const evidenceCount = Object.keys(state.discovered).length;

  const open = (o: Parameters<typeof openOverlay>[0]) => {
    sfx.paper();
    openOverlay(o);
  };

  const goToComputer = () => {
    if (zooming) return;
    sfx.thunk();
    setZooming(true);
    window.setTimeout(() => dispatch({ type: "SET_VIEW", view: "computer" }), 900);
  };

  return (
    <div className="desk-root">
      <div className="desk-stage" style={{ ["--stage-scale" as string]: scale }}>
        <div className={`desk-camera ${zooming ? "is-zooming" : "is-entering"}`}>
          <DeskSurface />

          <DeskObject label="Magnifying glass" x={436} y={300} w={140} h={140} rotate={24} z={2} decorative>
            <MagnifierArt />
          </DeskObject>

          {caseDef.photos.map((p) => {
            const l = PHOTO_LAYOUT[p.id];
            return (
              <DeskObject
                key={p.id}
                label="Photograph"
                sublabel={p.title}
                x={l.x}
                y={l.y}
                w={220}
                h={196}
                rotate={l.rot}
                z={l.z}
                unread={unread(p.id)}
                onActivate={() => open({ type: "photo", id: p.id })}
              >
                <PhotoArt scene={p.scene} />
              </DeskObject>
            );
          })}

          {caseDef.documents.map((d) => {
            const l = DOC_LAYOUT[d.id];
            return (
              <DeskObject
                key={d.id}
                label={d.deskLabel}
                sublabel={l.sub}
                x={l.x}
                y={l.y}
                w={l.w}
                h={l.h}
                rotate={l.rot}
                z={l.z}
                unread={unread(d.id)}
                onActivate={() => open({ type: "document", id: d.id })}
              >
                {d.kind === "memo" ? <MemoArt /> : d.kind === "report" ? <ReportArt /> : <MessageSlipArt />}
              </DeskObject>
            );
          })}

          <DeskObject
            label="Coffee"
            sublabel="Bureau-issue, lukewarm"
            x={36}
            y={824}
            w={180}
            h={170}
            rotate={-4}
            z={9}
            onActivate={() => {
              sfx.click();
              say(MUG_LINES[mugIdx.current++ % MUG_LINES.length]);
            }}
            extra={
              <span className="steam" aria-hidden>
                <span />
                <span />
                <span />
              </span>
            }
          >
            <MugArt />
          </DeskObject>

          <DeskObject label="Nameplate" x={640} y={928} w={280} h={60} z={2} decorative>
            <NameplateArt />
          </DeskObject>

          <DeskObject
            label="Records terminal"
            sublabel="Switch on the machine"
            x={545}
            y={18}
            w={470}
            h={490}
            z={4}
            onActivate={goToComputer}
          >
            <MonitorArt solved={state.solved} />
          </DeskObject>

          <DeskObject label="Keyboard" sublabel="Use the terminal" x={548} y={588} w={420} h={146} z={5} onActivate={goToComputer}>
            <KeyboardArt />
          </DeskObject>

          <DeskObject label="Mouse" x={986} y={606} w={56} h={94} rotate={8} z={5} decorative>
            <MouseArt />
          </DeskObject>

          <DeskObject
            label="Desk lamp"
            sublabel={state.lampOn ? "Switch off" : "Switch on"}
            x={1250}
            y={4}
            w={320}
            h={370}
            z={3}
            onActivate={() => {
              sfx.click();
              dispatch({ type: "TOGGLE_LAMP" });
            }}
          >
            <LampArt on={state.lampOn} />
          </DeskObject>

          <DeskObject
            label="Case file"
            sublabel="No. 52-014 · The Missing Ledger"
            x={1046}
            y={420}
            w={380}
            h={280}
            rotate={-5}
            z={6}
            unread={unread("briefing")}
            onActivate={() => open({ type: "casefile" })}
          >
            <FolderArt />
          </DeskObject>

          <DeskObject
            label="Telephone"
            sublabel="Ring Sgt. Brennan for a hint"
            x={1398}
            y={470}
            w={210}
            h={190}
            rotate={9}
            z={5}
            onActivate={() => {
              sfx.ring();
              openOverlay({ type: "phone" });
            }}
          >
            <PhoneArt />
          </DeskObject>

          <DeskObject
            label="Notebook"
            sublabel={`Evidence & hypotheses · ${evidenceCount} entries`}
            x={1130}
            y={728}
            w={250}
            h={310}
            rotate={7}
            z={7}
            onActivate={() => open({ type: "notebook" })}
          >
            <NotebookArt />
          </DeskObject>

          {/* lighting */}
          <div className="desk-blinds" />
          <div className="desk-light desk-light--lamp" style={{ opacity: state.lampOn ? 1 : 0 }} />
          <div className="desk-light desk-light--dark" style={{ opacity: state.lampOn ? 0 : 1 }} />
          <div className="desk-light desk-light--shade" />
        </div>
        <div className={`desk-blackout ${zooming ? "on" : ""}`} />
      </div>

      <div className="desk-hud" style={{ top: 14, left: 14 }}>
        <div className="hud-plate">
          <strong>TRACE</strong> · CASE 52-014 · THE MISSING LEDGER
        </div>
      </div>
      <div className="desk-hud" style={{ top: 14, right: 14 }}>
        <span className="hud-btn" aria-live="polite">
          Evidence · {evidenceCount}
          {state.solved ? " · CLOSED" : ""}
        </span>
        <button type="button" className="hud-btn" onClick={() => dispatch({ type: "TOGGLE_MUTE" })} aria-pressed={!state.muted}>
          Sound · {state.muted ? "off" : "on"}
        </button>
      </div>

      {/* Compact access bar for small screens; on desktop the desk itself is the menu. */}
      <nav className="desk-hud desk-quickbar" style={{ bottom: 12, left: 12, right: 12, justifyContent: "center", flexWrap: "wrap" }}>
        <button className="hud-btn" onClick={() => open({ type: "casefile" })}>Case file</button>
        <button className="hud-btn" onClick={() => open({ type: "notebook" })}>Notebook</button>
        <button className="hud-btn" onClick={goToComputer}>Terminal</button>
      </nav>

      {caption && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-16 z-[70] px-5 py-2 text-[15px]"
          style={{ fontFamily: "var(--font-typewriter)", color: "#ecdcb6", background: "rgba(10,6,3,0.82)", border: "1px solid rgba(236,220,182,0.25)" }}
        >
          {caption}
        </div>
      )}
    </div>
  );
}
