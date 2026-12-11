import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Reads ?focus= from a dashboard URL, scrolls the matching section into view
 * and returns the value so the section can also be highlighted.
 *
 * The timeout lets the portal layout finish its own scroll-to-top on route
 * changes before this section scroll runs.
 */
export function useFocusSection(): string | null {
  const [params] = useSearchParams();
  const focus = params.get("focus");

  useEffect(() => {
    if (!focus) return;
    const timer = window.setTimeout(() => {
      document
        .getElementById(`section-${focus}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focus]);

  return focus;
}
