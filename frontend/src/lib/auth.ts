import type { PortalRole } from "../data/portal";
import { api, csrfToken } from "./http";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: PortalRole;
  affiliation?: string | null;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const data = await api<{ user?: AuthUser } | AuthUser>("/api/auth/me");
    return "user" in data ? (data.user ?? null) : (data as AuthUser);
  } catch {
    return null;
  }
}

export async function signIn(
  email: string,
  password: string,
  role?: PortalRole,
): Promise<AuthUser> {
  return api<AuthUser>("/api/auth/login", {
    method: "POST",
    body: { email, password, role },
  });
}

export async function register(
  name: string,
  email: string,
  password: string,
  role: PortalRole,
  affiliation?: string,
): Promise<AuthUser> {
  return api<AuthUser>("/api/auth/register", {
    method: "POST",
    body: { name, email, password, role, affiliation: affiliation || undefined },
  });
}

export async function signOut(): Promise<void> {
  try {
    await api("/api/auth/logout", { method: "POST" });
  } catch {
    // The UI clears its local session even when the request fails.
  }
}

export { csrfToken };
