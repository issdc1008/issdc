import { describe, expect, it, vi } from "vitest";
import { waitFor } from "@testing-library/react";
import { StudentDashboard } from "../pages/portal/StudentDashboard";
import { AuthorDashboard } from "../pages/portal/AuthorDashboard";
import { ScientistDashboard } from "../pages/portal/ScientistDashboard";
import { renderWithProviders } from "./helpers";

describe("dashboard focus routing", () => {
  it("scrolls to and highlights the student learning panel", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => {});
    renderWithProviders(<StudentDashboard />, "/portal/student?focus=learning");
    await waitFor(() => expect(scroll).toHaveBeenCalled());
    expect(document.getElementById("section-learning")?.className).toContain("ring-2");
    scroll.mockRestore();
  });

  it("scrolls to and highlights the author submissions panel", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => {});
    renderWithProviders(<AuthorDashboard />, "/portal/author?focus=submissions");
    await waitFor(() => expect(scroll).toHaveBeenCalled());
    expect(document.getElementById("section-submissions")?.className).toContain("ring-2");
    scroll.mockRestore();
  });

  it("scrolls to and highlights the scientist projects panel", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => {});
    renderWithProviders(<ScientistDashboard />, "/portal/scientist?focus=projects");
    await waitFor(() => expect(scroll).toHaveBeenCalled());
    expect(document.getElementById("section-projects")?.className).toContain("ring-2");
    scroll.mockRestore();
  });

  it("does not scroll when no focus parameter is present", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(() => {});
    renderWithProviders(<StudentDashboard />, "/portal/student");
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(scroll).not.toHaveBeenCalled();
    scroll.mockRestore();
  });
});
