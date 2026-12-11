import { Moon, Sun } from "lucide-react";
import { cn } from "../lib/utils";
import { useTheme } from "../lib/theme";

type ThemeToggleProps = {
  className?: string;
  /** Show a short text label next to the icon (used in the portal header). */
  withLabel?: boolean;
};

export function ThemeToggle({ className, withLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={label}
      aria-label={label}
      aria-pressed={!isDark}
      data-theme-toggle
      className={cn(
        "theme-toggle inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2 py-1.5 text-[12px] text-slate-200 transition-colors hover:bg-white/10 hover:text-white",
        withLabel && "px-2.5",
        className,
      )}
    >
      {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
      {withLabel && <span>{isDark ? "Light" : "Dark"}</span>}
    </button>
  );
}
