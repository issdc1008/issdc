import type { ReactNode } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../lib/theme";
import { LanguageProvider } from "../lib/i18n";
import { AccessibilityProvider } from "../lib/accessibility";

export function renderWithProviders(ui: ReactNode, route = "/") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ThemeProvider>
        <LanguageProvider>
          <AccessibilityProvider>{ui}</AccessibilityProvider>
        </LanguageProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
}
