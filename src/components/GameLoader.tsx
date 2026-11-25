"use client";

import dynamic from "next/dynamic";

// The game is entirely client-side (session state, Web Audio, WebAssembly SQL),
// so it is rendered without SSR.
const Game = dynamic(() => import("./Game"), {
  ssr: false,
  loading: () => <div className="loading-screen">TRACE</div>,
});

export default function GameLoader() {
  return <Game />;
}
