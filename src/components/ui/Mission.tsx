"use client";

import { useGame } from "@/game/GameContext";

/** The current tutorial step, or null when the case has no tutorial or it is finished. */
export function useMission() {
  const { caseDef, state } = useGame();
  const steps = caseDef.tutorial;
  if (!steps?.length || state.solved) return null;
  const index = steps.findIndex(({ done }) => {
    switch (done.type) {
      case "read":
        return !done.ids.every((id) => state.readItems.includes(id));
      case "booted":
        return !state.booted;
      case "query":
        return !state.history.some((h) => h.ok && new RegExp(`\\b${done.table}\\b`, "i").test(h.sql));
      case "clue":
        return !state.discovered[done.id];
      case "solved":
        return true;
    }
  });
  return index < 0 ? null : { step: steps[index], n: index + 1, total: steps.length };
}

/** One short line that tells the player what to do next. */
export function Mission({ computer }: { computer?: boolean }) {
  const { t } = useGame();
  const m = useMission();
  if (!m) return null;
  return (
    <div className={`mission ${computer ? "mission--computer" : ""}`} role="status" aria-live="polite">
      <span className="mission__n">{t("step", { n: m.n, total: m.total })}</span>
      <span>
        {m.step.text} {m.step.sql && <code>{m.step.sql}</code>}
      </span>
    </div>
  );
}
