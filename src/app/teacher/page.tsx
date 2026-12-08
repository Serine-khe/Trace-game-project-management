"use client";

import { useCallback, useEffect, useState } from "react";
import { authFetch, backendMode, currentUser, logout } from "@/lib/auth";

// Teacher panel (role "teacher"): class progress, leaderboard, cases, accounts.
// Every call goes through Traefik to the services; the services check the role.

interface Row {
  case_id: string;
  username: string;
  queries_run: number;
  attempts: number;
  solved: boolean;
  best_stars: number;
  discovered: string[];
  updated_at: string;
}
interface Leader {
  username: string;
  stars: number;
  solved: number;
}
interface CaseRow {
  case_id: string;
  number: string;
  title_en: string;
  level: number;
  published: boolean;
}
interface UserRow {
  id: number;
  username: string;
  role: "player" | "teacher";
  last_login: string | null;
}

async function getJson<T>(path: string): Promise<T> {
  const r = await authFetch(path);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.json();
}

export default function TeacherPage() {
  const [me] = useState(() => (typeof window === "undefined" ? null : currentUser()));
  const [progress, setProgress] = useState<Row[]>([]);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [cases, setCases] = useState<CaseRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [p, l, c, u] = await Promise.all([
        getJson<Row[]>("/game/progress/all"),
        getJson<Leader[]>("/game/leaderboard"),
        getJson<CaseRow[]>("/game/cases"),
        getJson<UserRow[]>("/auth/users"),
      ]);
      setProgress(p);
      setLeaders(l);
      setCases(c);
      setUsers(u);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    if (me?.role === "teacher") void load();
  }, [me, load]);

  const togglePublished = async (c: CaseRow) => {
    await authFetch(`/game/cases/${c.case_id}`, { method: "PATCH", body: JSON.stringify({ published: !c.published }) });
    void load();
  };
  const setRole = async (u: UserRow, role: UserRow["role"]) => {
    await authFetch(`/auth/users/${u.id}`, { method: "PATCH", body: JSON.stringify({ role }) });
    void load();
  };

  if (!backendMode) return <main className="teacher"><p>The teacher panel needs the backend (NEXT_PUBLIC_TRACE_API_URL).</p></main>;
  if (!me) return <main className="teacher"><p>Sign in first. <a href="/">Back to the game</a></p></main>;
  if (me.role !== "teacher") return <main className="teacher"><p>Teachers only. <a href="/">Back to the game</a></p></main>;

  return (
    <main className="teacher">
      <header>
        <h1>TRACE · Teacher panel</h1>
        <span>
          {me.username} · <button onClick={() => void load()}>Refresh</button> · <a href="/">Game</a> ·{" "}
          <button onClick={() => (logout(), (window.location.href = "/"))}>Sign out</button>
        </span>
      </header>
      {error && <p className="teacher__error">{error}</p>}

      <section>
        <h2>Leaderboard</h2>
        <table>
          <thead>
            <tr><th>#</th><th>Player</th><th>Cases solved</th><th>Stars</th></tr>
          </thead>
          <tbody>
            {leaders.map((l, i) => (
              <tr key={l.username}><td>{i + 1}</td><td>{l.username}</td><td>{l.solved}</td><td>{"★".repeat(l.stars ?? 0) || "—"}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Class progress</h2>
        <table>
          <thead>
            <tr><th>Player</th><th>Case</th><th>Queries</th><th>Answers sent</th><th>Clues</th><th>Solved</th><th>Updated</th></tr>
          </thead>
          <tbody>
            {progress.map((p) => (
              <tr key={`${p.username}-${p.case_id}`}>
                <td>{p.username}</td><td>{p.case_id}</td><td>{p.queries_run}</td><td>{p.attempts}</td><td>{p.discovered.length}</td>
                <td>{p.solved ? "★".repeat(p.best_stars) : "—"}</td><td>{new Date(p.updated_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Cases</h2>
        <table>
          <thead>
            <tr><th>Level</th><th>Case</th><th>Title</th><th>Published</th></tr>
          </thead>
          <tbody>
            {cases.map((c) => (
              <tr key={c.case_id}>
                <td>{c.level}</td><td>{c.number}</td><td>{c.title_en}</td>
                <td><button onClick={() => void togglePublished(c)}>{c.published ? "Yes · hide" : "No · publish"}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Accounts</h2>
        <table>
          <thead>
            <tr><th>Name</th><th>Role</th><th>Last login</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td>
                <td>
                  <select value={u.role} disabled={u.username === me.username} onChange={(e) => void setRole(u, e.target.value as UserRow["role"])}>
                    <option value="player">player</option>
                    <option value="teacher">teacher</option>
                  </select>
                </td>
                <td>{u.last_login ? new Date(u.last_login).toLocaleString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
