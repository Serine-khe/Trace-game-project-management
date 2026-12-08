"use client";

import { useState } from "react";
import { LANGS, translate, type Lang, type UIKey } from "@/game/i18n";
import { login, register } from "@/lib/auth";

const LANG_KEY = "trace:lang";
const NAMES = { en: "English", fr: "Français" };

function savedLang(): Lang {
  try {
    const l = localStorage.getItem(LANG_KEY);
    if (l === "en" || l === "fr") return l;
  } catch {
    /* ignore */
  }
  return "en";
}

/** Sign in or create an account (backend mode only), before the game starts. */
export function LoginScreen() {
  const [lang, setLang] = useState<Lang>(savedLang);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = (k: UIKey, vars?: Record<string, string>) => translate(lang, k, vars);

  const chooseLang = (l: Lang) => {
    setLang(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = mode === "in" ? await login(username.trim(), password) : await register(username.trim(), password);
    setBusy(false);
    if (!r.ok) setError(mode === "in" ? t("loginFailed") : t("signUpFailed", { x: r.error }));
  };

  return (
    <div className="intro" lang={lang}>
      <form className="intro__inner login" onSubmit={submit}>
        <h1 className="intro__title">TRACE</h1>
        <div className="intro__case">{t("loginTitle")}</div>
        <p className="intro__text">{t("loginSub")}</p>
        <label className="login__field">
          <span>{t("username")}</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus required minLength={3} maxLength={30} />
        </label>
        <label className="login__field">
          <span>{t("password")}</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "in" ? "current-password" : "new-password"}
            required
            minLength={6}
          />
        </label>
        {error && (
          <p className="login__error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="intro__btn" disabled={busy}>
          {busy ? "…" : mode === "in" ? t("signIn") : t("signUp")}
        </button>
        <button type="button" className="login__switch" onClick={() => (setMode(mode === "in" ? "up" : "in"), setError(null))}>
          {mode === "in" ? t("toSignUp") : t("toSignIn")}
        </button>
        <div className="lang-switch">
          {LANGS.map((l) => (
            <button key={l} type="button" lang={l} className={`intro__lang ${lang === l ? "is-active" : ""}`} aria-pressed={lang === l} onClick={() => chooseLang(l)}>
              {NAMES[l]}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
}
