import type { UIKey } from "@/game/i18n";

// The office cats. One cat sits on the desk in each case; they take turns,
// so each cat comes back every three levels.
export type CatId = "minu" | "kate" | "simba";

export interface CatDef {
  id: CatId;
  name: UIKey;
  lines: UIKey[];
  /** Picture in public/art. The cat only appears once this file exists. */
  art: string;
  /** Recorded meow in public/sfx. If it is missing, a synthesized meow plays. */
  sound: string;
  /** Voice of the synthesized meow: base pitch (Hz) and length (s). */
  voice: { pitch: number; length: number };
}

export const CATS: Record<CatId, CatDef> = {
  minu: { id: "minu", name: "minu", lines: ["minu1", "minu2", "minu3"], art: "minu.webp", sound: "/sfx/minu-meow.wav", voice: { pitch: 560, length: 0.66 } },
  kate: { id: "kate", name: "kate", lines: ["kate1", "kate2", "kate3"], art: "kate.webp", sound: "/sfx/kate-meow.wav", voice: { pitch: 760, length: 0.48 } },
  simba: { id: "simba", name: "simba", lines: ["simba1", "simba2", "simba3"], art: "simba.webp", sound: "/sfx/simba-meow.wav", voice: { pitch: 360, length: 0.95 } },
};

const TURN: CatId[] = ["minu", "kate", "simba"];

/** The cat of a case: its own `cat` field, or the next cat in turn (level 0 Minu, 1 Kate, 2 Simba, 3 Minu…). */
export function catForCase(c: { id: string; cat?: CatId }): CatDef {
  if (c.cat) return CATS[c.cat];
  const level = Number(/level-(\d+)/.exec(c.id)?.[1] ?? 0);
  return CATS[TURN[level % TURN.length]];
}
