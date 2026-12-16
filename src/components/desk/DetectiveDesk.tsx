"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useGame } from "@/game/GameContext";
import type { UIKey } from "@/game/i18n";
import { catForCase } from "@/game/cats";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { Mission } from "@/components/ui/Mission";
import { sfx } from "@/lib/sfx";
import { backendMode, currentUser, logout } from "@/lib/auth";
import { DeskObject, type LabelPos } from "./DeskObject";
import { FennecArt, PhotoScene } from "./DeskArt";

// The desk follows the Figma frame "Desk/Scene" (1600 x 900). Every object is
// placed by its centre, its size and its rotation, exactly as in Figma.
const STAGE_W = 1600;
const STAGE_H = 900;
const ART = "/art/";

const MUG_LINES: UIKey[] = ["coffee1", "coffee2", "coffee3"];

interface Place {
  cx: number;
  cy: number;
  w: number;
  h: number;
  rot?: number;
  label?: LabelPos;
}
const box = ({ cx, cy, w, h }: Place) => ({ x: cx - w / 2, y: cy - h / 2, w, h });

// Figma slots. Papers and photos fill the slots in order, so a case with one
// photo and one paper leaves the rest of the desk calm.
const PHOTO_SLOTS: Place[] = [
  { cx: 150, cy: 176, w: 236, h: 168, rot: -9, label: "bottom-start" },
  { cx: 376, cy: 182, w: 236, h: 168, rot: 6, label: "bottom" },
  { cx: 262, cy: 298, w: 236, h: 168, rot: -3.5, label: "bottom" },
];
const PAPER_SLOTS: Place[] = [
  { cx: 148, cy: 572, w: 215, h: 285, rot: -9, label: "top-start" },
  { cx: 358, cy: 566, w: 215, h: 275, rot: 6, label: "top" },
];

const P = {
  coffee: { cx: 122, cy: 782, w: 185, h: 193, label: "top-start" },
  magnifier: { cx: 463, cy: 352, w: 118, h: 137 },
  keyboard: { cx: 790, cy: 496, w: 510, h: 268, rot: -3 },
  monitor: { cx: 800, cy: 160, w: 520, h: 501, label: "bottom" },
  folder: { cx: 1232, cy: 522, w: 360, h: 292, rot: -5 },
  phone: { cx: 1490, cy: 700, w: 320, h: 238, rot: 9, label: "top-end" },
  notebook: { cx: 1222, cy: 742, w: 205, h: 263, rot: 10 },
  lamp: { cx: 1470, cy: 212, w: 322, h: 303, rot: 25, label: "bottom-end" },
  pencil: { cx: 965, cy: 705, w: 120, h: 116, rot: -14 },
  clipA: { cx: 1085, cy: 385, w: 56, h: 45, rot: 20 },
  clipB: { cx: 585, cy: 668, w: 24, h: 66, rot: -24 },
  clipC: { cx: 330, cy: 805, w: 52, h: 47, rot: 30 },
  eraser: { cx: 700, cy: 735, w: 62, h: 50, rot: 12 },
  // empty wood between the monitor and the lamp, in the lamplight
  minu: { cx: 1172, cy: 200, w: 184, h: 155, rot: -6, label: "bottom" },
} satisfies Record<string, Place>;

function Img({ src, style }: { src: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={ART + src} alt="" draggable={false} className="desk-img" style={style} />;
}

/** Decorative desk items: no clicks, no labels. */
function Decor({ place, src, shadow = "low" }: { place: Place; src: string; shadow?: "low" | "high" }) {
  const b = box(place);
  return (
    <div
      className={`desk-decor desk-shadow--${shadow}`}
      style={{ left: b.x, top: b.y, width: b.w, height: b.h, transform: `rotate(${place.rot ?? 0}deg)` }}
      aria-hidden
    >
      <Img src={src} />
    </div>
  );
}

function Obj({
  place,
  children,
  shadow = "high",
  ...rest
}: {
  place: Place;
  children: ReactNode;
  shadow?: "low" | "high";
  label: string;
  sublabel?: string;
  z?: number;
  unread?: boolean;
  onActivate?: () => void;
  extra?: ReactNode;
}) {
  const b = box(place);
  return (
    <DeskObject {...rest} x={b.x} y={b.y} w={b.w} h={b.h} rotate={place.rot ?? 0} labelPos={place.label} className={`desk-shadow--${shadow}`}>
      {children}
    </DeskObject>
  );
}

export function DetectiveDesk() {
  const { caseDef, state, dispatch, openOverlay, t } = useGame();
  const user = backendMode ? currentUser() : null;
  const [scale, setScale] = useState(1);
  const [zooming, setZooming] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  const captionTimer = useRef<number | undefined>(undefined);
  const mugIdx = useRef(0);
  const cat = catForCase(caseDef);
  const catIdx = useRef(0);
  const [hasCat, setHasCat] = useState(false);

  // The case's cat appears as soon as its picture exists in public/art.
  useEffect(() => {
    setHasCat(false);
    const probe = new Image();
    probe.onload = () => setHasCat(true);
    probe.src = ART + cat.art;
  }, [cat.art]);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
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
  const clueCount = Object.keys(state.discovered).length;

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
        <div className={`desk-camera ${zooming ? "is-zooming" : "is-entering"}`} data-fonts={fontsReady ? "ready" : "loading"}>
          <Img src="desk.webp" style={{ position: "absolute", inset: 0, width: STAGE_W, height: STAGE_H, objectFit: "cover" }} />

          {/* evidence prints */}
          {caseDef.photos.slice(0, PHOTO_SLOTS.length).map((p, i) => (
            <Obj
              key={p.id}
              place={PHOTO_SLOTS[i]}
              shadow="low"
              label={t("photo")}
              sublabel={p.title}
              z={3 + i}
              unread={unread(p.id)}
              onActivate={() => open({ type: "photo", id: p.id })}
            >
              {p.image ? (
                <Img src={p.image} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
              ) : (
                <div className="desk-print">
                  <PhotoScene scene={p.scene} />
                </div>
              )}
            </Obj>
          ))}

          <Decor place={P.magnifier} src="magnifier.webp" />

          {/* loose papers */}
          {caseDef.documents.slice(0, PAPER_SLOTS.length).map((d, i) => (
            <Obj
              key={d.id}
              place={PAPER_SLOTS[i]}
              shadow="low"
              label={d.deskLabel}
              sublabel={d.title}
              z={6 + i}
              unread={unread(d.id)}
              onActivate={() => open({ type: "document", id: d.id })}
              extra={
                d.fennec ? (
                  <span className="desk-fennec" aria-hidden>
                    <FennecArt />
                  </span>
                ) : undefined
              }
            >
              <div className="desk-paper" key={String(fontsReady)}>
                <Img src="paper.webp" />
                <div className="desk-paper__text">
                  <div className="desk-paper__head">{d.header}</div>
                  <div className="desk-paper__rule" />
                  {d.meta.map((m) => (
                    <div key={m.label} className="desk-paper__meta">
                      <span>{m.label}</span> {m.value}
                    </div>
                  ))}
                  <div className="desk-paper__rule" />
                  {d.body.map((line, k) => (
                    <p key={k} className={k === 0 ? "desk-paper__line" : "desk-paper__hand"}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </Obj>
          ))}

          <Obj
            place={P.coffee}
            label={t("coffee")}
            sublabel={t("coffeeSub")}
            z={9}
            onActivate={() => {
              sfx.click();
              say(t(MUG_LINES[mugIdx.current++ % MUG_LINES.length]));
            }}
            extra={
              <span className="steam" aria-hidden>
                <span />
                <span />
                <span />
              </span>
            }
          >
            <Img src="saucer.webp" />
            <Img src="cup.webp" style={{ position: "absolute", left: 30, top: 37, width: 152, height: 122 }} />
          </Obj>

          {hasCat && (
            <Obj
              place={P.minu}
              label={t(cat.name)}
              sublabel={t("minuSub")}
              z={5}
              onActivate={() => {
                sfx.meow(cat.sound, cat.voice);
                say(t(cat.lines[catIdx.current++ % cat.lines.length]));
              }}
            >
              <Img src={cat.art} style={{ objectFit: "contain" }} />
            </Obj>
          )}

          <Obj place={P.keyboard} label={t("computer")} sublabel={t("turnOn")} z={4} onActivate={goToComputer}>
            <Img src="keyboard.webp" />
          </Obj>

          <Obj place={P.monitor} label={t("computer")} sublabel={t("turnOn")} z={5} onActivate={goToComputer}>
            <Img src="monitor.webp" />
            <div className="desk-glass" key={String(fontsReady)}>
              <p className="desk-glass__title">TRACE/OS</p>
              <p>{t(state.solved ? "monitorClosed" : "monitorOpen", { n: caseDef.number })}</p>
              <p>
                {t("monitorClick")} <span className="blink">▌</span>
              </p>
            </div>
          </Obj>

          <Obj
            place={P.folder}
            label={t("caseFile")}
            sublabel={caseDef.title}
            z={6}
            unread={unread("briefing")}
            onActivate={() => open({ type: "casefile" })}
          >
            <Img src="folder.webp" />
            <span className="desk-folder__tab" key={`tab-${fontsReady}`}>{caseDef.number}</span>
            <span className="desk-folder__label" key={`label-${fontsReady}`}>
              <span>{t("caseNo", { n: caseDef.number }).toUpperCase()}</span>
              <span className="desk-folder__title">{caseDef.title.toUpperCase()}</span>
              <span className="desk-folder__unit">ALGER · 1986</span>
            </span>
            <span className="desk-folder__stamp" key={`stamp-${fontsReady}`}>{t("secret").toUpperCase()}</span>
          </Obj>

          <Obj
            place={P.notebook}
            label={t("notebook")}
            sublabel={t("notebookSub", { n: clueCount })}
            z={7}
            onActivate={() => open({ type: "notebook" })}
          >
            <Img src="notebook.webp" />
            <span className="desk-notebook__title" key={`notes-${fontsReady}`}>
              NOTES
            </span>
          </Obj>

          <Obj
            place={P.phone}
            label={t("phone")}
            sublabel={t("phoneSub")}
            z={6}
            onActivate={() => openOverlay({ type: "phone" })}
          >
            <Img src="phone.webp" />
          </Obj>

          <Decor place={P.pencil} src="pencil.webp" />
          <Decor place={P.clipA} src="clip-a.webp" />
          <Decor place={P.clipB} src="clip-b.webp" />
          <Decor place={P.clipC} src="clip-c.webp" />
          <Decor place={P.eraser} src="eraser.webp" />

          <Obj
            place={P.lamp}
            label={t("lamp")}
            sublabel={state.lampOn ? t("lampOff") : t("lampOn")}
            z={8}
            onActivate={() => {
              sfx.click();
              dispatch({ type: "TOGGLE_LAMP" });
            }}
          >
            <Img src={state.lampOn ? "lamp-on.webp" : "lamp-off.webp"} style={{ transform: "scaleY(-1)" }} />
          </Obj>

          {/* lighting, above the objects (Figma: "Lighting (above objects)") */}
          <div className="desk-lighting desk-lighting--on" style={{ opacity: state.lampOn ? 1 : 0 }} aria-hidden>
            <div className="lit lit--wall" />
            <div className="lit lit--pool" />
            <div className="lit lit--bloom" />
            <div className="lit lit--falloff" />
            <div className="lit lit--screen" />
            <div className="lit lit--left" />
          </div>
          <div className="desk-lighting" style={{ opacity: state.lampOn ? 0 : 1 }} aria-hidden>
            <div className="lit lit--dark" />
            <div className="lit lit--screen-off" />
          </div>
          <div className="desk-grain" aria-hidden />
        </div>
        <div className={`desk-blackout ${zooming ? "on" : ""}`} />
      </div>

      <div className="desk-hud desk-hud--left" style={{ top: 14, left: 14 }}>
        <div className="hud-plate">
          <strong>TRACE</strong> · {caseDef.title.toUpperCase()}
        </div>
      </div>
      <div className="desk-hud desk-hud--right" style={{ top: 14, right: 14 }}>
        <span className="hud-btn" aria-live="polite">
          {t("clues")} · {clueCount}
          {state.solved ? ` · ${t("closed")}` : ""}
        </span>
        <button type="button" className="hud-btn" onClick={() => dispatch({ type: "SHOW_INTRO" })}>
          {t("cases")}
        </button>
        <LangSwitch className="hud-btn" />
        <button type="button" className="hud-btn" onClick={() => dispatch({ type: "TOGGLE_MUTE" })} aria-pressed={!state.muted}>
          {state.muted ? t("soundOff") : t("soundOn")}
        </button>
        <button
          type="button"
          className="hud-btn"
          onClick={() => dispatch({ type: "TOGGLE_MUSIC" })}
          aria-pressed={state.musicOn}
          disabled={state.muted}
          title={state.muted ? t("musicNeedsSound") : undefined}
        >
          {state.musicOn && !state.muted ? t("musicOn") : t("musicOff")}
        </button>
        {backendMode && user && (
          <>
            {user.role === "teacher" && (
              <a className="hud-btn" href="/teacher">
                {t("teacherPanel")}
              </a>
            )}
            <button type="button" className="hud-btn" onClick={logout} title={user.username}>
              {t("logout")} · {user.username}
            </button>
          </>
        )}
      </div>

      <Mission />


      {caption && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-28 z-[70] px-5 py-2 text-[15px]"
          style={{ fontFamily: "var(--font-typewriter)", color: "#ecdcb6", background: "rgba(10,6,3,0.82)", border: "1px solid rgba(236,220,182,0.25)" }}
        >
          {caption}
        </div>
      )}
    </div>
  );
}
