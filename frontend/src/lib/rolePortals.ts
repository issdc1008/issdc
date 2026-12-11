import type { PortalRole } from "../data/portal";

/** Roles that have a dedicated public entry point and dashboard section. */
export type GatedRole = Extract<PortalRole, "student" | "author" | "scientist">;

export const ROLE_PORTALS: Record<
  GatedRole,
  { entry: string; label: string; focus: "learning" | "submissions" | "projects" }
> = {
  student: { entry: "GYAAN", label: "Student", focus: "learning" },
  author: { entry: "VIGYAAN", label: "Author", focus: "submissions" },
  scientist: { entry: "Research & Collaboration", label: "Scientist", focus: "projects" },
};

export function isGatedRole(value: string | null | undefined): value is GatedRole {
  return value === "student" || value === "author" || value === "scientist";
}

/** Login URL used by the GYAN / VIGYAAN / Research entry points. */
export function roleLoginPath(role: GatedRole): string {
  return `/login?role=${role}`;
}
