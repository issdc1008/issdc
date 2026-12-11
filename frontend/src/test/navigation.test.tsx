import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen, within } from "@testing-library/react";
import { SiteHeader } from "../components/site/SiteHeader";
import { renderWithProviders } from "./helpers";

describe("header navigation", () => {
  it("opens Missions and Explore on hover", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SiteHeader />, "/");

    const missions = screen.getByRole("button", { name: "Missions" });
    expect(missions.getAttribute("aria-expanded")).toBe("false");
    await user.hover(missions);
    expect(missions.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector('a[href="/missions/aditya-l1"]')).not.toBeNull();

    const explore = screen.getByRole("button", { name: "Explore" });
    await user.hover(explore);
    expect(explore.getAttribute("aria-expanded")).toBe("true");
    expect(document.querySelector('a[href="/missions/aditya-l1"]')).toBeNull();
  });

  it("keeps exactly three role entry points in Explore and no Portals button", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SiteHeader />, "/");

    const explore = screen.getByRole("button", { name: "Explore" });
    await user.click(explore);
    const menu = screen.getByRole("link", { name: "GYAAN" }).parentElement;
    const links = menu ? within(menu).getAllByRole("link") : [];
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/login?role=student",
      "/login?role=author",
      "/login?role=scientist",
    ]);
    expect(screen.queryByRole("button", { name: /Portals/i })).toBeNull();
  });

  it("exposes the mobile navigation toggle and its menu items", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SiteHeader />, "/");

    const toggle = screen.getByRole("button", { name: "Toggle navigation" });
    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByRole("link", { name: "GYAAN" }).length).toBeGreaterThan(0);
  });
});
