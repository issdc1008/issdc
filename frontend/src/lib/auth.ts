import type { PortalRole } from "../data/portal";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: PortalRole;
}

function csrfToken(): string {
  const match = document.cookie.match(/(?:^|;\s*)issdc_csrf=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

async function readError(response: Response, fallback: string): Promise<Error> {
  const body = (await response.json().catch(() => ({}))) as { detail?: string };
  return new Error(body.detail || fallback);
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const response = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (!response.ok) return null;
    const data = (await response.json()) as { user?: AuthUser } | AuthUser;
    return "user" in data ? (data.user ?? null) : (data as AuthUser);
  } catch {
    return null;
  }
}

export async function signIn(email: string, password: string, role?: PortalRole): Promise<AuthUser> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ email, password, role }),
  });
  if (!response.ok) throw await readError(response, "Sign-in failed.");
  return (await response.json()) as AuthUser;
}

export async function register(
  name: string,
  email: string,
  password: string,
  role: PortalRole,
): Promise<AuthUser> {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ name, email, password, role }),
  });
  if (!response.ok) throw await readError(response, "Registration failed.");
  return (await response.json()) as AuthUser;
}

export async function signOut(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken() },
      credentials: "same-origin",
    });
  } catch {
    // Even if the request fails, the UI still clears the local session.
  }
}
