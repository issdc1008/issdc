import type { PortalRole } from "../data/portal";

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
