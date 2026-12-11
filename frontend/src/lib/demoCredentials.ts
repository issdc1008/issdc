import type { PortalRole } from "../data/portal";

/** Roles whose sign-in is gated by a fixed demo account. */
export type GatedRole = Extract<PortalRole, "student" | "author" | "scientist">;

export interface DemoCredential {
  email: string;
  password: string;
  /** Display name used in the signed-in session. */
  name: string;
  /** Portal the user came from, shown on the sign-in screen. */
  entry: string;
  /** Dashboard section to reveal after sign-in. */
  focus: "learning" | "submissions" | "projects";
}

export const DEMO_CREDENTIALS: Record<GatedRole, DemoCredential> = {
  student: {
    email: "student@gmail.com",
    password: "student@123",
    name: "Student",
    entry: "GYAAN",
    focus: "learning",
  },
  author: {
    email: "author@gmail.com",
    password: "author@123",
    name: "Author",
    entry: "VIGYAAN",
    focus: "submissions",
  },
  scientist: {
    email: "scientist@gmail.com",
    password: "scientist@123",
    name: "Scientist",
    entry: "Research & Collaboration",
    focus: "projects",
  },
};

export function isGatedRole(value: string | null | undefined): value is GatedRole {
  return value === "student" || value === "author" || value === "scientist";
}

/** Login URL used by the GYAN / VIGYAAN / Research entry points. */
export function roleLoginPath(role: GatedRole): string {
  return `/login?role=${role}`;
}
