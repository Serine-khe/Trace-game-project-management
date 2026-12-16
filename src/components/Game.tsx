"use client";

import { useState } from "react";
import { GameProvider, useGame } from "@/game/GameContext";
import { sfx } from "@/lib/sfx";
import { DetectiveDesk } from "./desk/DetectiveDesk";
import { CaseFileModal } from "./desk/CaseFileModal";
import { DocumentViewer } from "./desk/DocumentViewer";
import { PhotoViewer } from "./desk/PhotoViewer";
import { PhoneDialog } from "./desk/PhoneDialog";
import { CRTMonitor } from "./computer/CRTMonitor";
import { EvidenceNotebook } from "./notebook/EvidenceNotebook";
import { CaseConclusion } from "./notebook/CaseConclusion";
import { LangSwitch } from "./ui/LangSwitch";
import { CaseGate, CaseList } from "./CaseList";
import { Toasts } from "./ui/Toasts";

function Overlays() {
  const { state } = useGame();
  const o = state.overlay;
  if (!o) return null;
  switch (o.type) {
    case "casefile":
      return <CaseFileModal />;
    case "document":
      return <DocumentViewer id={o.id} />;
    case "photo":
      return <PhotoViewer id={o.id} />;
    case "notebook":
      return <EvidenceNotebook />;
    case "conclusion":
      return <CaseConclusion />;
    case "phone":
      return <PhoneDialog />;
  }
}

function Intro() {
  const { caseDef, dispatch, t } = useGame();
  const [leaving, setLeaving] = useState(false);
  const begin = () => {
    sfx.paper();
    setLeaving(true);
    window.setTimeout(() => dispatch({ type: "INTRO_SEEN" }), 850);
  };
  return (
    <div className={`intro ${leaving ? "leaving" : ""}`}>
      <div className="intro__inner">
        <div className="intro__place">{caseDef.place}</div>
        <h1 className="intro__title">TRACE</h1>
        <div className="intro__case">{caseDef.title.toUpperCase()}</div>
        <p className="intro__text">{caseDef.teaser}</p>
        <button type="button" className="intro__btn" onClick={begin} autoFocus>
          {t("start")}
        </button>
        <LangSwitch className="intro__lang" />
        <CaseList />
      </div>
    </div>
  );
}

/** Figma HUD/Tab: always visible on the desk, above any open paper. */
function DeskTabs() {
  const { state, dispatch, openOverlay, closeOverlay, t } = useGame();
  const open = state.overlay?.type;
  const tab = (type: "casefile" | "notebook") => (
    <button
      type="button"
      className={`desk-tab ${open === type ? "is-active" : ""}`}
      aria-pressed={open === type}
      onClick={() => {
        sfx.paper();
        if (open === type) closeOverlay();
        else openOverlay({ type });
      }}
    >
      {type === "casefile" ? t("caseFile") : t("notebook")}
    </button>
  );
  return (
    <nav className="desk-tabs" aria-label="TRACE">
      {tab("casefile")}
      {tab("notebook")}
      <button
        type="button"
        className="desk-tab"
        onClick={() => {
          sfx.thunk();
          dispatch({ type: "SET_VIEW", view: "computer" });
        }}
      >
        {t("appTerminal")}
      </button>
    </nav>
  );
}

/** On a phone held upright the desk and the terminal are too small to play:
 *  say so (CSS shows this only below 600px wide, in portrait). */
function PhoneNotice() {
  const { t } = useGame();
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div className="phone-notice" role="dialog" aria-modal="true" aria-labelledby="phone-notice-title">
      <div className="phone-notice__card">
        <div className="phone-notice__icon" aria-hidden>⟲</div>
        <h2 id="phone-notice-title">{t("phoneTitle")}</h2>
        <p>{t("phoneText")}</p>
        <LangSwitch className="hud-btn" />
        <button type="button" className="phone-notice__continue" onClick={() => setDismissed(true)}>
          {t("phoneContinue")}
        </button>
      </div>
    </div>
  );
}

function Shell() {
  const { state } = useGame();
  return (
    <>
      {state.view === "desk" ? <DetectiveDesk /> : <CRTMonitor />}
      <Overlays />
      {state.view === "desk" && state.introSeen && <DeskTabs />}
      <Toasts />
      <CaseGate />
      {!state.introSeen && <Intro />}
      {state.introSeen && <PhoneNotice />}
    </>
  );
}

export default function Game() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  );
}
