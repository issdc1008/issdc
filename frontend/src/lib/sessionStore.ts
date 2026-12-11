import type { AuthUser } from "./auth";

/** In-memory mirror of the server-side session, kept in sync across tabs/views. */
let current: AuthUser | null = null;
const listeners = new Set<() => void>();

export function getSessionUser(): AuthUser | null {
  return current;
}

export function setSessionUser(user: AuthUser | null): void {
  current = user;
  listeners.forEach((listener) => listener());
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
