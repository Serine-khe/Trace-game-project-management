// Login session for backend ("http") mode. The auth-service issues a short
// access token and a longer refresh token; every API call carries the access
// token, and an expired one is refreshed once, transparently.

export interface User {
  id: number;
  username: string;
  role: "player" | "teacher";
}

interface Session {
  access: string;
  refresh: string;
  user: User;
}

const KEY = "trace:session";
const base = (process.env.NEXT_PUBLIC_TRACE_API_URL ?? "").replace(/\/$/, "");
const listeners = new Set<() => void>();

/** True when the game runs against the real backend (not the in-browser mock). */
export const backendMode = Boolean(base);

function decode(token: string): User {
  const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
  return { id: Number(payload.user_id), username: payload.username, role: payload.role === "teacher" ? "teacher" : "player" };
}

function read(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function write(s: Session | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode: the session lasts until reload */
  }
  listeners.forEach((l) => l());
}

export function currentUser(): User | null {
  return read()?.user ?? null;
}

export function onSessionChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** A short reason from a DRF error body, for the login form. */
function reason(body: unknown): string {
  if (body && typeof body === "object") {
    const first = Object.values(body as Record<string, unknown>)[0];
    if (Array.isArray(first)) return String(first[0]);
    if (typeof first === "string") return first;
  }
  return "?";
}

async function post(path: string, data: unknown) {
  const res = await fetch(`${base}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

export async function login(username: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const r = await post("/auth/login", { username, password });
    if (!r.ok) return { ok: false, error: reason(r.body) };
    write({ access: r.body.access, refresh: r.body.refresh, user: decode(r.body.access) });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function register(username: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const r = await post("/auth/register", { username, password });
    if (!r.ok) return { ok: false, error: reason(r.body) };
    write({ access: r.body.access, refresh: r.body.refresh, user: decode(r.body.access) });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function logout() {
  write(null);
}

let refreshing: Promise<boolean> | null = null;

async function refresh(): Promise<boolean> {
  const s = read();
  if (!s) return false;
  refreshing ??= post("/auth/refresh", { refresh: s.refresh })
    .then((r) => {
      if (!r.ok) {
        write(null);
        return false;
      }
      write({ ...s, access: r.body.access, refresh: r.body.refresh ?? s.refresh, user: decode(r.body.access) });
      return true;
    })
    .catch(() => false)
    .finally(() => (refreshing = null));
  return refreshing;
}

/** fetch() to the API with the access token; refreshes it once if expired. */
export async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const send = () =>
    fetch(`${base}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init.headers ?? {}), Authorization: `Bearer ${read()?.access ?? ""}` },
    });
  let res = await send();
  if (res.status === 401 && (await refresh())) res = await send();
  return res;
}
