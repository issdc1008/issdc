import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * Single source of truth for the accessibility tools. The state is shared by
 * the floating panel and the A+/A/A- buttons in the site header, applied to
 * the document root, and persisted between visits.
 */

export type AccessibilityFeature =
  | "contrast"
  | "cursor"
  | "highlight-links"
  | "text-spacing"
  | "friendly-font"
  | "line-height"
  | "text-align"
  | "no-videos"
  | "no-tooltips";

const FEATURES: AccessibilityFeature[] = [
  "contrast",
  "cursor",
  "highlight-links",
  "text-spacing",
  "friendly-font",
  "line-height",
  "text-align",
  "no-videos",
  "no-tooltips",
];

export const FEATURE_CLASSES: Record<AccessibilityFeature, string> = {
  contrast: "a11y-contrast",
  cursor: "a11y-cursor",
  "highlight-links": "a11y-highlight-links",
  "text-spacing": "a11y-text-spacing",
  "friendly-font": "a11y-friendly-font",
  "line-height": "a11y-line-height",
  "text-align": "a11y-text-align",
  "no-videos": "a11y-no-videos",
  "no-tooltips": "a11y-no-tooltips",
};

const STORAGE_KEY = "issdc-accessibility-settings";
export const FONT_DEFAULT = 120;
export const FONT_MIN = 100;
export const FONT_MAX = 150;
export const FONT_STEP = 5;

type Settings = {
  features: Record<AccessibilityFeature, boolean>;
  fontScale: number;
};

type AccessibilityContextValue = {
  settings: Settings;
  toggleFeature: (feature: AccessibilityFeature) => void;
  setFeature: (feature: AccessibilityFeature, enabled: boolean) => void;
  setFontScale: (scale: number) => void;
  stepFont: (delta: number) => void;
  cycleFont: () => void;
  reset: () => void;
};

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

const clampFont = (value: number) =>
  Math.min(FONT_MAX, Math.max(FONT_MIN, Math.round(value)));

const defaultSettings = (): Settings => ({
  features: FEATURES.reduce(
    (accumulator, feature) => ({ ...accumulator, [feature]: false }),
    {} as Record<AccessibilityFeature, boolean>,
  ),
  fontScale: FONT_DEFAULT,
});

const loadSettings = (): Settings => {
  const base = defaultSettings();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    const features = { ...base.features };
    FEATURES.forEach((feature) => {
      if (typeof parsed.features?.[feature] === "boolean") {
        features[feature] = parsed.features[feature] as boolean;
      }
    });
    return {
      features,
      fontScale:
        typeof parsed.fontScale === "number" && Number.isFinite(parsed.fontScale)
          ? clampFont(parsed.fontScale)
          : FONT_DEFAULT,
    };
  } catch {
    return base;
  }
};

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  // Videos that were playing when "Toggle Videos" was switched on. Only
  // these are resumed when the tool is switched off again.
  const playingVideos = useRef(new Map<HTMLVideoElement, boolean>());
  const savedTitles = useRef(new Map<Element, string>());

  const setFeature = useCallback((feature: AccessibilityFeature, enabled: boolean) => {
    setSettings((current) => ({
      ...current,
      features: { ...current.features, [feature]: enabled },
    }));
  }, []);

  const toggleFeature = useCallback(
    (feature: AccessibilityFeature) => {
      setSettings((current) => ({
        ...current,
        features: { ...current.features, [feature]: !current.features[feature] },
      }));
    },
    [],
  );

  const setFontScale = useCallback((scale: number) => {
    setSettings((current) => ({ ...current, fontScale: clampFont(scale) }));
  }, []);

  const stepFont = useCallback((delta: number) => {
    setSettings((current) => ({
      ...current,
      fontScale: clampFont(current.fontScale + delta),
    }));
  }, []);

  // "Bigger Font" must never make text smaller: clamp at the maximum instead
  // of cycling back to the default.
  const cycleFont = useCallback(() => {
    setSettings((current) => ({
      ...current,
      fontScale: clampFont(current.fontScale + FONT_STEP),
    }));
  }, []);

  const reset = useCallback(() => setSettings(defaultSettings()), []);

  // Apply classes, font size and persistence in one place so the panel and
  // the header controls can never disagree.
  useEffect(() => {
    const root = document.documentElement;
    FEATURES.forEach((feature) => {
      root.classList.toggle(FEATURE_CLASSES[feature], settings.features[feature]);
    });
    root.style.setProperty("--site-font-zoom", String(settings.fontScale / 100));
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* storage can be unavailable in private mode */
    }
  }, [settings]);

  // Pause background videos while the tool is active, including videos that
  // are added later by a route change, and restore only those that were
  // playing beforehand.
  useEffect(() => {
    if (!settings.features["no-videos"]) return;
    const pauseVideos = () => {
      document.querySelectorAll("video").forEach((video) => {
        if (!playingVideos.current.has(video)) {
          playingVideos.current.set(video, !video.paused);
        }
        video.pause();
      });
    };
    pauseVideos();
    const observer = new MutationObserver(pauseVideos);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [settings.features]);

  useEffect(() => {
    if (settings.features["no-videos"]) return;
    playingVideos.current.forEach((wasPlaying, video) => {
      if (wasPlaying && video.isConnected && video.paused) {
        void video.play().catch(() => undefined);
      }
    });
    playingVideos.current.clear();
  }, [settings.features]);

  // Remove native tooltips while the tool is active. The observer keeps up
  // with title attributes React sets during later renders. On deactivation
  // the observer is disconnected before the original titles are restored.
  useEffect(() => {
    if (!settings.features["no-tooltips"]) return;
    const stripTitles = () => {
      document.querySelectorAll("[title]").forEach((element) => {
        const value = element.getAttribute("title");
        if (!value) return;
        if (!savedTitles.current.has(element)) savedTitles.current.set(element, value);
        element.removeAttribute("title");
      });
    };
    const restoreTitles = () => {
      savedTitles.current.forEach((value, element) => {
        if (element.isConnected) element.setAttribute("title", value);
      });
      savedTitles.current.clear();
    };

    stripTitles();
    const observer = new MutationObserver(stripTitles);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["title"],
    });
    return () => {
      observer.disconnect();
      restoreTitles();
    };
  }, [settings.features]);

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      settings,
      toggleFeature,
      setFeature,
      setFontScale,
      stepFont,
      cycleFont,
      reset,
    }),
    [settings, toggleFeature, setFeature, setFontScale, stepFont, cycleFont, reset],
  );

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
}

export function useAccessibility(): AccessibilityContextValue {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error("useAccessibility must be used inside AccessibilityProvider");
  }
  return context;
}
