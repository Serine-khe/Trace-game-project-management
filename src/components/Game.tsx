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
  const { dispatch } = useGame();
  const [leaving, setLeaving] = useState(false);
  const begin = () => {
    sfx.paper();
    setLeaving(true);
    window.setTimeout(() => dispatch({ type: "INTRO_SEEN" }), 850);
  };
  return (
    <div className={`intro ${leaving ? "leaving" : ""}`}>
      <div className="intro__inner">
        <div className="intro__place">BAYPORT, CALIFORNIA · MONDAY, 16 JUNE 1952 · 8:40 A.M.</div>
        <h1 className="intro__title">TRACE</h1>
        <div className="intro__case">CASE 52-014 · THE MISSING LEDGER</div>
        <p className="intro__text">
          A ledger is gone from a locked cabinet. Three people had the run of the records room that night, and every one of them
          has a story. The door clocks, the statements and the money are all on file now. Read them closely.
        </p>
        <button type="button" className="intro__btn" onClick={begin} autoFocus>
          TAKE A SEAT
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
      <Toasts />
      {!state.introSeen && <Intro />}
      <div className="film-grain" aria-hidden />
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
