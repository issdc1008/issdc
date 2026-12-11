import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { setSessionUser } from "../lib/sessionStore";

// jsdom does not implement these browser APIs that the app (or framer-motion) uses.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

// jsdom defines scrollTo but throws "not implemented" when called.
window.scrollTo = () => {};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  setSessionUser(null);
  sessionStorage.clear();
  localStorage.clear();
});
