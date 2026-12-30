import { afterEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { PortalLayout } from "../components/portal/PortalLayout";
import { setSessionUser } from "../lib/sessionStore";
import { renderWithProviders } from "./helpers";

function renderPortal() {
  return renderWithProviders(
    <Routes>
      <Route path="/portal" element={<PortalLayout />}>
        <Route index element={<div>portal home</div>} />
      </Route>
    </Routes>,
    "/portal",
  );
}

afterEach(() => setSessionUser(null));

describe("role-isolated portal navigation", () => {
  it("shows only the signed-in role's workspace links", () => {
    setSessionUser({ id: "u1", email: "student@gmail.com", name: "Student", role: "student" });
    renderPortal();

    expect(screen.getByRole("link", { name: "Student" })).not.toBeNull();
    expect(screen.queryByRole("link", { name: "Author" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Scientist" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Administration" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Content management/ })).toBeNull();
  });

  it("hides role workspaces from guests until they sign in", () => {
    renderPortal();
    expect(screen.queryByRole("link", { name: "Student" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Author" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Scientist" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Administration" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Content management/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Portal home" })).not.toBeNull();
  });

  it("gives administrators the VIGYAAN submission review workspace", () => {
    setSessionUser({ id: "u2", email: "admin@issdc.local", name: "Admin", role: "admin" });
    renderPortal();

    expect(screen.getByRole("link", { name: "Submission review" }).getAttribute("href")).toBe(
      "/portal/submissions",
    );
    expect(screen.getByRole("link", { name: "Content management" })).not.toBeNull();
    expect(screen.queryByRole("link", { name: "Author" })).toBeNull();
  });

  it("keeps submission review hidden from students", () => {
    setSessionUser({ id: "u1", email: "student@gmail.com", name: "Student", role: "student" });
    renderPortal();

    expect(screen.queryByRole("link", { name: "Submission review" })).toBeNull();
  });
});
