"use client";

import { useGame } from "@/game/GameContext";
import { LANGS } from "@/game/i18n";

const NAMES = { en: "English", fr: "Français" };

export function LangSwitch({ className }: { className: string }) {
  const { lang, setLang, t } = useGame();
  return (
    <div className="lang-switch" role="group" aria-label={t("chooseLanguage")}>
      {LANGS.map((l) => (
        <button key={l} type="button" lang={l} className={`${className} ${lang === l ? "is-active" : ""}`} aria-pressed={lang === l} onClick={() => setLang(l)}>
          {NAMES[l]}
        </button>
      ))}
    </div>
  );
}
