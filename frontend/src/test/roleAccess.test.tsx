import { describe, expect, it } from "vitest";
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

  it("shows all role links to guests who are previewing the portal", () => {
    renderPortal();
    expect(screen.getByRole("link", { name: "Student" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Author" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Scientist" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Administration" })).not.toBeNull();
  });
});
