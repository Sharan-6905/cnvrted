// cnvrted — client auth. Stores the JWT + user in localStorage, and calls the
// backend /auth endpoints. Self-contained (does NOT import api.ts) so api.ts can
// import getToken/clearAuth from here without a circular dependency.

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

const TOKEN_KEY = "cnvrted_token";
const USER_KEY = "cnvrted_user";

export type AuthUser = { id: string; email: string; username?: string; is_admin?: boolean };

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function isAuthed(): boolean {
  return !!getToken();
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}

function persist(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Full logout: drop the token AND the active-profile pointers so the next
// account starts on a clean slate (never inherits the previous user's profile).
export function logout() {
  clearAuth();
  if (typeof window !== "undefined") {
    localStorage.removeItem("cnvrted_profile_id");
    localStorage.removeItem("cnvrted_username");
    window.location.href = "/login";
  }
}

async function authPost(path: string, body: unknown) {
  const r = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    // FastAPI HTTPException → { detail: "..." }
    const msg = typeof data?.detail === "string" ? data.detail : `Request failed (${r.status})`;
    throw new Error(msg);
  }
  return data as { token: string; user: AuthUser };
}

export async function registerUser(p: { email: string; username: string; password: string }): Promise<AuthUser> {
  const data = await authPost("/auth/register", p);
  persist(data.token, data.user);
  return data.user;
}

export async function loginUser(p: { email: string; password: string }): Promise<AuthUser> {
  const data = await authPost("/auth/login", p);
  persist(data.token, data.user);
  return data.user;
}
