import { describe, expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import { useLanguage } from "../lib/i18n";
import { DOCUMENTS, MISSIONS, PUBLICATIONS } from "../data/site";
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

describe("content integrity", () => {
  it("keeps the corrected document and mission counts", () => {
    expect(DOCUMENTS).toHaveLength(25);
    expect(MISSIONS).toHaveLength(11);
  });

  it("has no fabricated publication records and links only to official PDFs", () => {
    expect(PUBLICATIONS.filter((paper) => paper.sample)).toHaveLength(0);
    for (const paper of PUBLICATIONS) {
      expect(paper.url?.startsWith("https://www.issdc.gov.in/docs/")).toBe(true);
    }
  });
});
