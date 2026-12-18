import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { RegisterPage } from "../pages/RegisterPage";
import { renderWithProviders } from "./helpers";

describe("author entry points", () => {
  it("honours ?role=author on the VIGYAAN registration link", () => {
    renderWithProviders(<RegisterPage />, "/register?role=author");

    expect(screen.getByRole("button", { name: "Author" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("link", { name: "Sign in" }).getAttribute("href")).toBe(
      "/login?role=author",
    );
  });
});
