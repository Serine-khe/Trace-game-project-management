"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { backendMode, currentUser, onSessionChange, type User } from "@/lib/auth";
import { LoginScreen } from "./LoginScreen";

// The game is entirely client-side (session state, Web Audio, WebAssembly SQL),
// so it is rendered without SSR.
const Game = dynamic(() => import("./Game"), {
  ssr: false,
  loading: () => <div className="loading-screen">TRACE</div>,
});

export default function GameLoader() {
  // With a backend, the player signs in first. Without one (mock mode), the game opens directly.
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    setUser(currentUser());
    return onSessionChange(() => setUser(currentUser()));
  }, []);

  if (!backendMode) return <Game />;
  if (user === undefined) return <div className="loading-screen">TRACE</div>;
  if (!user) return <LoginScreen />;
  return <Game key={user.id} />;
}
