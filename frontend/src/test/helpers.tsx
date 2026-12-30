import type { ReactNode } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../lib/theme";
import { LanguageProvider } from "../lib/i18n";
import { AccessibilityProvider } from "../lib/accessibility";
import { SiteContentProvider } from "../lib/content";

export function renderWithProviders(ui: ReactNode, route = "/") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ThemeProvider>
        <LanguageProvider>
          <AccessibilityProvider>
            <SiteContentProvider>{ui}</SiteContentProvider>
          </AccessibilityProvider>
        </LanguageProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
}
