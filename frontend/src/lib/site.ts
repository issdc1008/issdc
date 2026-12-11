import type { PortalRole } from "../data/portal";

export const DEMO_SESSION_KEY = "issdc-demo-session-v1";

export interface DemoSession {
  name: string;
  email: string;
  role: PortalRole;
  createdAt: string;
}

export const ROLE_LABELS: Record<PortalRole, string> = {
  student: "Student",
  author: "Author",
  scientist: "Scientist",
  admin: "Administrator",
};

export const ROLE_HOME: Record<PortalRole, string> = {
  student: "/portal/student",
  author: "/portal/author",
  scientist: "/portal/scientist",
  admin: "/portal/admin",
};

export function getDemoSession(): DemoSession | null {
  try {
    const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoSession;
    if (!parsed || typeof parsed.name !== "string" || !(parsed.role in ROLE_LABELS)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setDemoSession(session: Omit<DemoSession, "createdAt">): DemoSession {
  const full: DemoSession = { ...session, createdAt: new Date().toISOString() };
  try {
    sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(full));
  } catch {
    /* session storage may be unavailable */
  }
  window.dispatchEvent(new CustomEvent("issdc:demo-session"));
  return full;
}

export function clearDemoSession(): void {
  try {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent("issdc:demo-session"));
}

export function formatDate(value: string, opts?: Intl.DateTimeFormatOptions): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** Reset scroll position when the route changes. */
export function scrollToTop(): void {
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
}
