import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import { useLanguage } from "../lib/i18n";
import officialContent from "../../../data/official_content.json";
import { HOME_TILES } from "../data/officialHome";
import { renderWithProviders } from "./helpers";

function LanguageProbe() {
  const { language, toggleLanguage, t } = useLanguage();
  const ch3 = HOME_TILES.find((tile) => tile.name === "Chandrayaan-3");
  return (
    <div>
      <button type="button" onClick={toggleLanguage}>
        toggle language
      </button>
      <span data-testid="home-label">{t("Home")}</span>
      <span data-testid="ch3-description">{t(ch3?.description ?? "")}</span>
      <span data-testid="language">{language}</span>
    </div>
  );
}

describe("language switching", () => {
  it("switches English/Hindi and translates the refreshed mission copy", async () => {
    const user = userEvent.setup();
    renderWithProviders(<LanguageProbe />, "/");

    const label = screen.getByTestId("home-label");
    const description = screen.getByTestId("ch3-description");
    expect(label.textContent).toBe("Home");
    expect(description.textContent).toBe(HOME_TILES.find((tile) => tile.name === "Chandrayaan-3")?.description);

    await user.click(screen.getByRole("button", { name: "toggle language" }));

    expect(screen.getByTestId("language").textContent).toBe("hi");
    expect(label.textContent).toBe("मुख्य पृष्ठ");
    expect(description.textContent).toContain("अनुवर्ती मिशन");
    expect(document.documentElement.lang).toBe("hi");
  });
});

describe("official content source", () => {
  it("keeps the curated document and mission counts", () => {
    expect(officialContent.documents).toHaveLength(25);
    expect(officialContent.missions).toHaveLength(11);
  });

  it("links publications to official ISSDC documents", () => {
    for (const paper of officialContent.publications) {
      expect(paper.url?.startsWith("https://www.issdc.gov.in/")).toBe(true);
    }
  });

  it("does not mark any publication as sample content", () => {
    expect(officialContent.publications.filter((paper) => "sample" in paper)).toHaveLength(0);
  });
});
