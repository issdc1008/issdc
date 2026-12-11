import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AccessibilityProvider } from "./lib/accessibility";
import { LanguageProvider } from "./lib/i18n";
import { ThemeProvider } from "./lib/theme";
import "./index.css";
import "./theme.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element was not found");
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <LanguageProvider>
      <ThemeProvider>
        <AccessibilityProvider>
          <App />
        </AccessibilityProvider>
      </ThemeProvider>
    </LanguageProvider>
  </React.StrictMode>,
);
