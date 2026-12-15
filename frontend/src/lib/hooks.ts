import { useCallback, useEffect, useRef, useState } from "react";

interface ResourceState<T> {
  data: T | null;
  loading: boolean;
  error: string;
}

/**
 * Loads an authenticated API resource and exposes a manual reload function.
 * The effect re-runs whenever `deps` change or `reload()` is called.
 */
export function useApiResource<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<ResourceState<T>>({
    data: null,
    loading: true,
    error: "",
  });
  const [tick, setTick] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, loading: true, error: "" }));
    loaderRef
      .current()
      .then((data) => {
        if (active) setState({ data, loading: false, error: "" });
      })
      .catch((error: Error) => {
        if (!active) return;
        setState((current) => ({
          data: current.data,
          loading: false,
          error: error.message || "The request could not be completed.",
        }));
      });
    return () => {
      active = false;
    };
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((value) => value + 1), []);

  return { ...state, reload };
}

/** Small helper for mutations that should show a temporary confirmation. */
export function useNotice() {
  const [notice, setNotice] = useState("");
  const [tone, setTone] = useState<"success" | "error">("success");

  const show = (message: string, nextTone: "success" | "error" = "success") => {
    setNotice(message);
    setTone(nextTone);
    window.setTimeout(() => setNotice(""), 6000);
  };

  return { notice, tone, show, clear: () => setNotice("") };
}
