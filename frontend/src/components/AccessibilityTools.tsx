import {
  AlignLeft,
  CaseSensitive,
  CirclePause,
  Code,
  Contrast,
  Link2,
  MessageCircle,
  Monitor,
  MousePointer2,
  MoveVertical,
  Type,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FONT_DEFAULT,
  FONT_MAX,
  FONT_STEP,
  useAccessibility,
  type AccessibilityFeature,
} from "../lib/accessibility";
import { useLanguage } from "../lib/i18n";
import { cn } from "../lib/utils";
import { AccessibilityBadgeIcon } from "./AccessibilityBadgeIcon";

/**
 * Floating accessibility panel. Each tool updates the shared settings in
 * `AccessibilityProvider`; the provider applies the CSS classes and font size
 * to the document root and saves them for the next visit.
 */

type Tool = {
  key: string;
  label: string;
  icon: typeof Contrast;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
};

const panelRequested = () => {
  try {
    if (new URLSearchParams(window.location.search).get("a11y") === "open") return true;
    // HashRouter puts query strings after the hash, e.g. #/about?a11y=open.
    const hashQuery = window.location.hash.split("?")[1] ?? "";
    return new URLSearchParams(hashQuery).get("a11y") === "open";
  } catch {
    return false;
  }
};

export function AccessibilityTools() {
  const { t } = useLanguage();
  const { settings, toggleFeature, cycleFont, reset } = useAccessibility();
  const [open, setOpen] = useState(panelRequested);
  const [announcement, setAnnouncement] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const closePanel = useCallback(() => {
    setOpen(false);
    const previous = returnFocusRef.current;
    if (previous?.isConnected) {
      previous.focus();
    } else {
      triggerRef.current?.focus();
    }
  }, []);

  // The header accessibility button toggles this panel.
  useEffect(() => {
    const onToggle = () => setOpen((value) => !value);
    window.addEventListener("issdc:toggle-accessibility", onToggle);
    return () => window.removeEventListener("issdc:toggle-accessibility", onToggle);
  }, []);

  // Move focus into the dialog when it opens, and back to the trigger on close.
  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element;
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target) ||
        target.closest("[data-a11y-trigger]")
      ) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, closePanel]);

  const toggle = (feature: AccessibilityFeature, label: string) => {
    toggleFeature(feature);
    setAnnouncement(`${t(label)} ${t(settings.features[feature] ? "disabled" : "enabled")}`);
  };

  const changeFont = () => {
    cycleFont();
    setAnnouncement(`${t("Font size")} ${Math.min(FONT_MAX, settings.fontScale + FONT_STEP)}%`);
  };

  const resetAll = () => {
    reset();
    setAnnouncement(t("Accessibility settings reset"));
  };

  const tools: Tool[] = [
    {
      key: "contrast",
      label: "Contrast +",
      icon: Contrast,
      active: settings.features.contrast,
      onClick: () => toggle("contrast", "High contrast"),
    },
    {
      key: "font",
      label: "Bigger Font",
      icon: CaseSensitive,
      active: settings.fontScale > FONT_DEFAULT,
      disabled: settings.fontScale >= FONT_MAX,
      onClick: changeFont,
    },
    {
      key: "cursor",
      label: "Cursor",
      icon: MousePointer2,
      active: settings.features.cursor,
      onClick: () => toggle("cursor", "Large cursor"),
    },
    {
      key: "highlight-links",
      label: "Highlight Link",
      icon: Link2,
      active: settings.features["highlight-links"],
      onClick: () => toggle("highlight-links", "Highlight links"),
    },
    {
      key: "text-spacing",
      label: "Text Spacing",
      icon: Code,
      active: settings.features["text-spacing"],
      onClick: () => toggle("text-spacing", "Text spacing"),
    },
    {
      key: "friendly-font",
      label: "Friendly Font",
      icon: Type,
      active: settings.features["friendly-font"],
      onClick: () => toggle("friendly-font", "Friendly font"),
    },
    {
      key: "line-height",
      label: "Line Height",
      icon: MoveVertical,
      active: settings.features["line-height"],
      onClick: () => toggle("line-height", "Line height"),
    },
    {
      key: "text-align",
      label: "Text Align",
      icon: AlignLeft,
      active: settings.features["text-align"],
      onClick: () => toggle("text-align", "Left text alignment"),
    },
    {
      key: "no-videos",
      label: "Toggle Videos",
      icon: CirclePause,
      active: settings.features["no-videos"],
      onClick: () => toggle("no-videos", "Background videos"),
    },
    {
      key: "no-tooltips",
      label: "Toggle Tooltips",
      icon: MessageCircle,
      active: settings.features["no-tooltips"],
      onClick: () => toggle("no-tooltips", "Tooltips"),
    },
  ];

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={t("Accessibility tools")}
        aria-expanded={open}
        aria-controls="accessibility-tools-panel"
        aria-haspopup="dialog"
        className={cn(
          "fixed bottom-4 left-4 z-[70] grid h-14 w-14 place-items-center rounded-full transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 sm:bottom-5 sm:left-5",
          open && "scale-105",
        )}
      >
        <AccessibilityBadgeIcon className="h-12 w-12 drop-shadow-[0_4px_14px_rgba(30,136,229,0.5)]" />
      </button>

      {open && (
        <div
          ref={panelRef}
          id="accessibility-tools-panel"
          role="dialog"
          aria-label={t("Accessibility Tools")}
          className="fixed bottom-20 left-4 z-[70] max-h-[calc(100vh-7rem)] w-[min(92vw,360px)] overflow-y-auto rounded-md border border-[#aeb8c2] bg-white text-[#1f2933] shadow-[0_18px_50px_rgba(0,0,0,0.45)] sm:bottom-24 sm:left-5"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-[#0e7286] px-4 py-2.5">
            <h2 className="font-site text-[16px] font-medium text-white">{t("Accessibility Tools")}</h2>
            <button
              ref={closeRef}
              type="button"
              onClick={closePanel}
              aria-label={t("Close accessibility tools")}
              className="grid h-7 w-7 place-items-center rounded text-white/90 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 p-2.5">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.key}
                  type="button"
                  onClick={tool.onClick}
                  disabled={tool.disabled}
                  aria-pressed={tool.active}
                  title={tool.key === "font" ? `${t("Font size")}: ${settings.fontScale}%` : undefined}
                  className={cn(
                    "flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-[3px] border px-2 py-2 text-center text-[12.5px] leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                    tool.active
                      ? "border-[#0e7286] bg-[#e4f2f5] font-medium text-[#0a5b6b]"
                      : "border-[#d5dbe1] bg-white text-[#2b3440] hover:bg-[#f2f5f7]",
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                  <span>{t(tool.label)}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={resetAll}
              className="flex min-h-[44px] items-center justify-center rounded-[3px] border border-[#d5dbe1] bg-white px-2 py-2 text-[13px] font-semibold text-[#2b3440] transition-colors hover:bg-[#f2f5f7]"
            >
              {t("Reset")}
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="flex min-h-[44px] items-center justify-center rounded-[3px] border border-[#d5dbe1] bg-white px-2 py-2 text-[13px] font-semibold text-[#2b3440] transition-colors hover:bg-[#f2f5f7]"
            >
              {t("Reload")}
            </button>
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </>
  );
}
