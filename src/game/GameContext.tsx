"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { music, sfx } from "@/lib/sfx";
import { ACTIVE_CASE_ID, getCase } from "./cases";
import { translate, type Lang, type UIKey } from "./i18n";
import type { CaseDefinition, ClueCategory, ClueDef, ConclusionResult } from "./types";

// ---------------------------------------------------------------------------
// Session-wide game state: discoveries, notes, query history, desktop windows.
// Persisted to sessionStorage so a reload doesn't cost the player progress.
// ---------------------------------------------------------------------------

export type AppId = "people" | "terminal" | "clues";

export interface WindowState {
  id: AppId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  maximized: boolean;
  minimized: boolean;
}

export type Overlay =
  | { type: "casefile" }
  | { type: "document"; id: string }
  | { type: "photo"; id: string }
  | { type: "notebook" }
  | { type: "conclusion" }
  | { type: "phone" }
  | null;

/** Suspect board: person id -> proof box -> clue id. */
export type Board = Record<number, Partial<Record<ClueCategory, string>>>;

export type SuspectMark = "unknown" | "suspect" | "cleared";

export interface Discovery {
  at: number;
  source: string;
}

export interface HistoryEntry {
  id: number;
  sql: string;
  at: number;
  ok: boolean;
  rowCount?: number;
  error?: string;
  found?: number;
}

interface PersistedState {
  view: "desk" | "computer";
  introSeen: boolean;
  discovered: Record<string, Discovery>;
  readItems: string[];
  board: Board;
  suspectMarks: Record<number, SuspectMark>;
  history: HistoryEntry[];
  hintsUsed: number;
  /** Changes on every restart, so leftovers of an earlier run are ignored. */
  runId: number;
  booted: boolean;
  windows: WindowState[];
  terminalDraft: string;
  lastConclusion: ConclusionResult | null;
  solved: boolean;
  lampOn: boolean;
  muted: boolean;
  /** Background music. It also stays silent while all sound is off. */
  musicOn: boolean;
}

interface GameState extends PersistedState {
  overlay: Overlay;
  terminalInject: { sql: string; nonce: number } | null;
}

const STORAGE_KEY = `trace:${ACTIVE_CASE_ID}:v1`;
const LANG_KEY = "trace:lang";

const DEFAULT_SIZES: Record<AppId, { x: number; y: number; w: number; h: number }> = {
  people: { x: 140, y: 30, w: 780, h: 520 },
  terminal: { x: 130, y: 14, w: 1180, h: 680 },
  clues: { x: 230, y: 60, w: 620, h: 480 },
};

const initialPersisted: PersistedState = {
  view: "desk",
  introSeen: false,
  discovered: {},
  readItems: [],
  board: {},
  suspectMarks: {},
  history: [],
  hintsUsed: 0,
  runId: 1,
  booted: false,
  windows: [],
  terminalDraft: "",
  lastConclusion: null,
  solved: false,
  lampOn: true,
  muted: false,
  musicOn: true,
};

type Action =
  | { type: "SET_VIEW"; view: "desk" | "computer" }
  | { type: "SET_OVERLAY"; overlay: Overlay }
  | { type: "INTRO_SEEN" }
  | { type: "SHOW_INTRO" }
  | { type: "DISCOVER"; ids: string[]; source: string }
  | { type: "READ"; id: string }
  | { type: "SET_BOARD"; personId: number; slot: ClueCategory; clueId: string | null }
  | { type: "MARK_SUSPECT"; personId: number; mark: SuspectMark }
  | { type: "ADD_HISTORY"; entry: Omit<HistoryEntry, "id" | "at"> }
  | { type: "USE_HINT" }
  | { type: "BOOTED" }
  | { type: "OPEN_WINDOW"; id: AppId; bounds: { w: number; h: number } }
  | { type: "CLOSE_WINDOW"; id: AppId }
  | { type: "FOCUS_WINDOW"; id: AppId }
  | { type: "MOVE_WINDOW"; id: AppId; x: number; y: number }
  | { type: "RESIZE_WINDOW"; id: AppId; w: number; h: number }
  | { type: "TOGGLE_MAXIMIZE"; id: AppId }
  | { type: "MINIMIZE"; id: AppId }
  | { type: "SET_DRAFT"; sql: string }
  | { type: "INJECT_SQL"; sql: string }
  | { type: "CONCLUDE"; result: ConclusionResult }
  | { type: "TOGGLE_LAMP" }
  | { type: "TOGGLE_MUTE" }
  | { type: "TOGGLE_MUSIC" }
  | { type: "RESET" };

const topZ = (ws: WindowState[]) => ws.reduce((m, w) => Math.max(m, w.z), 0);

function reducer(state: GameState, a: Action): GameState {
  switch (a.type) {
    case "SET_VIEW":
      return { ...state, view: a.view, overlay: a.view === "computer" ? null : state.overlay };
    case "SET_OVERLAY":
      return { ...state, overlay: a.overlay };
    case "INTRO_SEEN":
      return { ...state, introSeen: true };
    case "SHOW_INTRO":
      return { ...state, introSeen: false, overlay: null };
    case "DISCOVER": {
      const discovered = { ...state.discovered };
      let changed = false;
      for (const id of a.ids) {
        if (!discovered[id]) {
          discovered[id] = { at: Date.now(), source: a.source };
          changed = true;
        }
      }
      return changed ? { ...state, discovered } : state;
    }
    case "READ":
      return state.readItems.includes(a.id) ? state : { ...state, readItems: [...state.readItems, a.id] };
    case "SET_BOARD": {
      const boxes = { ...(state.board[a.personId] ?? {}) };
      if (a.clueId) boxes[a.slot] = a.clueId;
      else delete boxes[a.slot];
      return { ...state, board: { ...state.board, [a.personId]: boxes } };
    }
    case "MARK_SUSPECT":
      return { ...state, suspectMarks: { ...state.suspectMarks, [a.personId]: a.mark } };
    case "ADD_HISTORY": {
      const id = (state.history[0]?.id ?? 0) + 1;
      return { ...state, history: [{ ...a.entry, id, at: Date.now() }, ...state.history].slice(0, 40) };
    }
    case "USE_HINT":
      return { ...state, hintsUsed: Math.min(state.hintsUsed + 1, getCase(ACTIVE_CASE_ID, "en").hints.length) };
    case "BOOTED":
      return { ...state, booted: true };
    case "OPEN_WINDOW": {
      const z = topZ(state.windows) + 1;
      const existing = state.windows.find((w) => w.id === a.id);
      if (existing) {
        return { ...state, windows: state.windows.map((w) => (w.id === a.id ? { ...w, z, minimized: false } : w)) };
      }
      const d = DEFAULT_SIZES[a.id];
      const w = Math.min(d.w, a.bounds.w - 16);
      const h = Math.min(d.h, a.bounds.h - 16);
      const x = Math.max(8, Math.min(d.x, a.bounds.w - w - 8));
      const y = Math.max(8, Math.min(d.y, a.bounds.h - h - 8));
      const small = a.bounds.w < 720;
      return {
        ...state,
        windows: [...state.windows, { id: a.id, x, y, w, h, z, maximized: small, minimized: false }],
      };
    }
    case "CLOSE_WINDOW":
      return { ...state, windows: state.windows.filter((w) => w.id !== a.id) };
    case "FOCUS_WINDOW": {
      const target = state.windows.find((w) => w.id === a.id);
      if (!target) return state;
      const z = topZ(state.windows);
      if (target.z === z && !target.minimized) return state;
      return { ...state, windows: state.windows.map((w) => (w.id === a.id ? { ...w, z: z + 1, minimized: false } : w)) };
    }
    case "MOVE_WINDOW":
      return { ...state, windows: state.windows.map((w) => (w.id === a.id ? { ...w, x: a.x, y: a.y } : w)) };
    case "RESIZE_WINDOW":
      return { ...state, windows: state.windows.map((w) => (w.id === a.id ? { ...w, w: a.w, h: a.h } : w)) };
    case "TOGGLE_MAXIMIZE":
      return { ...state, windows: state.windows.map((w) => (w.id === a.id ? { ...w, maximized: !w.maximized } : w)) };
    case "MINIMIZE":
      return { ...state, windows: state.windows.map((w) => (w.id === a.id ? { ...w, minimized: true } : w)) };
    case "SET_DRAFT":
      return { ...state, terminalDraft: a.sql };
    case "INJECT_SQL":
      return { ...state, terminalDraft: a.sql, terminalInject: { sql: a.sql, nonce: Date.now() } };
    case "CONCLUDE":
      return { ...state, lastConclusion: a.result, solved: state.solved || a.result.verdict === "solved" };
    case "TOGGLE_LAMP":
      return { ...state, lampOn: !state.lampOn };
    case "TOGGLE_MUTE":
      return { ...state, muted: !state.muted };
    case "TOGGLE_MUSIC":
      return { ...state, musicOn: !state.musicOn };
    case "RESET":
      return { ...initialPersisted, introSeen: true, runId: state.runId + 1, muted: state.muted, musicOn: state.musicOn, overlay: null, terminalInject: null };
  }
}

function loadInitial(): GameState {
  let persisted = initialPersisted;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) persisted = { ...initialPersisted, ...(JSON.parse(raw) as Partial<PersistedState>) };
  } catch {
    /* storage unavailable — start fresh */
  }
  return { ...persisted, overlay: null, terminalInject: null };
}

export interface Toast {
  id: number;
  clueId: string;
}

function loadLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === "fr" ? "fr" : "en";
  } catch {
    return "en";
  }
}

interface GameApi {
  caseDef: CaseDefinition;
  lang: Lang;
  setLang: (l: Lang) => void;
  /** UI text in the player's language. */
  t: (key: UIKey, vars?: Record<string, string | number>) => string;
  resetGame: () => void;
  state: GameState;
  dispatch: React.Dispatch<Action>;
  discover: (ids: string[], source: string) => Promise<string[]>;
  readItem: (id: string, grants?: string[]) => void;
  openOverlay: (o: Overlay) => void;
  closeOverlay: () => void;
  openApp: (id: AppId) => void;
  setScreenBounds: (b: { w: number; h: number }) => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  clueById: (id: string) => ClueDef | undefined;
}

const Ctx = createContext<GameApi | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(loadLang);
  const caseDef = useMemo(() => getCase(ACTIVE_CASE_ID, lang), [lang]);
  const t = useCallback((key: UIKey, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial);
  const boundsRef = useRef({ w: 1200, h: 720 });
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastSeq = useRef(0);

  const clueMap = useMemo(() => new Map(caseDef.clues.map((c) => [c.id, c])), [caseDef]);
  const clueById = useCallback((id: string) => clueMap.get(id), [clueMap]);

  // Persist
  useEffect(() => {
    const { overlay: _o, terminalInject: _t, ...persist } = state;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(persist));
    } catch {
      /* ignore */
    }
  }, [state]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    sfx.setMuted(state.muted);
  }, [state.muted]);

  // Background music: on unless the player turned it (or all sound) off.
  useEffect(() => {
    music.setEnabled(state.musicOn && !state.muted);
  }, [state.musicOn, state.muted]);

  // Browsers start audio only after a click; the first click starts the music.
  useEffect(() => {
    const unlock = () => music.unlock();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const dismissToast = useCallback((id: number) => setToasts((list) => list.filter((x) => x.id !== id)), []);

  // Ids already claimed this session — updated synchronously so double-invoked
  // effects or rapid queries never announce the same discovery twice.
  const claimedRef = useRef(new Set<string>(Object.keys(state.discovered)));

  const discover = useCallback(
    async (ids: string[], source: string) => {
      const claimed = claimedRef.current;
      const fresh = ids.filter((id, i) => !claimed.has(id) && clueMap.has(id) && ids.indexOf(id) === i);
      if (fresh.length === 0) return [];
      fresh.forEach((id) => claimed.add(id));
      dispatch({ type: "DISCOVER", ids: fresh, source });
      const derived = (await api.deriveClues(caseDef.id, [...claimed])).filter((d) => !claimed.has(d) && clueMap.has(d));
      derived.forEach((id) => claimed.add(id));
      const all = [...fresh, ...derived];
      if (derived.length) dispatch({ type: "DISCOVER", ids: derived, source: "deduction" });
      sfx.discover();
      setToasts((list) => [
        ...list,
        ...all.map((id) => ({ id: ++toastSeq.current, clueId: id })),
      ]);
      return all;
    },
    [caseDef.id, clueMap],
  );

  const readItem = useCallback(
    (id: string, grants?: string[]) => {
      dispatch({ type: "READ", id });
      if (grants?.length) void discover(grants, `document:${id}`);
    },
    [discover],
  );

  const openOverlay = useCallback((o: Overlay) => dispatch({ type: "SET_OVERLAY", overlay: o }), []);
  const closeOverlay = useCallback(() => dispatch({ type: "SET_OVERLAY", overlay: null }), []);
  const setScreenBounds = useCallback((b: { w: number; h: number }) => {
    boundsRef.current = b;
  }, []);
  const openApp = useCallback((id: AppId) => {
    sfx.click();
    dispatch({ type: "OPEN_WINDOW", id, bounds: boundsRef.current });
  }, []);

  const resetGame = useCallback(() => {
    claimedRef.current = new Set();
    setToasts([]);
    dispatch({ type: "RESET" });
  }, []);

  const value: GameApi = {
    caseDef,
    lang,
    setLang,
    t,
    resetGame,
    state,
    dispatch,
    discover,
    readItem,
    openOverlay,
    closeOverlay,
    openApp,
    setScreenBounds,
    toasts,
    dismissToast,
    clueById,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useGame outside GameProvider");
  return c;
}
