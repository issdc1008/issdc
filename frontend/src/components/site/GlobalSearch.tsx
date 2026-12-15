import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CornerDownLeft,
  Database,
  FileText,
  Globe2,
  LayoutDashboard,
  Search,
  Telescope,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchRecords, type SearchGroup, type SearchRecord } from "../../data/search";
import { useLanguage } from "../../lib/i18n";
import { cn } from "../../lib/utils";

const GROUP_ICONS: Record<SearchGroup, typeof Search> = {
  Pages: Globe2,
  Missions: Telescope,
  Learning: BookOpen,
  News: CalendarDays,
  Documents: FileText,
  Publications: BookOpen,
  Events: CalendarDays,
  Portal: LayoutDashboard,
};

const QUICK_LINKS = [
  { label: "Missions archive", to: "/missions" },
  { label: "Access data", to: "/data" },
  { label: "Document archive", to: "/documents" },
  { label: "Student portal", to: "/portal/student" },
];

export function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchRecord[]>([]);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      return;
    }
    let current = true;
    const timer = window.setTimeout(() => {
      searchRecords(term, 20)
        .then((records) => {
          if (current) setResults(records);
        })
        .catch(() => {
          if (current) setResults([]);
        });
    }, 180);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((value) => Math.min(results.length - 1, value + 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((value) => Math.max(0, value - 1));
      }
      if (event.key === "Enter" && results[active]) {
        event.preventDefault();
        openResult(results[active]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, results, active, onClose]);

  // Keep the highlighted row visible.
  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const openResult = (record: SearchRecord) => {
    onClose();
    if (record.external) {
      window.open(record.href, "_blank", "noopener,noreferrer");
    } else {
      navigate(record.href);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center px-3 pt-[7vh] sm:px-6 sm:pt-[10vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label={t("Search the ISSDC portal")}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            aria-label={t("Close search")}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/12 bg-[#0a1624] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Search className="h-5 w-5 shrink-0 text-sci-300" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("Search missions, data services, documents, events…")}
                className="min-w-0 flex-1 bg-transparent text-[14px] text-white placeholder:text-slate-500 focus:outline-none"
                aria-label={t("Search query")}
                autoComplete="off"
              />
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                aria-label={t("Close search")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div ref={listRef} className="max-h-[58vh] overflow-y-auto p-2">
              {query.trim() === "" ? (
                <div className="p-2">
                  <p className="px-2 pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
                    {t("Quick destinations")}
                  </p>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {QUICK_LINKS.map((link) => (
                      <button
                        key={link.to}
                        type="button"
                        onClick={() => {
                          onClose();
                          navigate(link.to);
                        }}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2.5 text-left text-[12.5px] text-slate-300 transition-colors hover:border-sci-400/30 hover:bg-sci-500/10 hover:text-white"
                      >
                        {t(link.label)}
                        <ArrowRight className="h-3.5 w-3.5 text-slate-600" />
                      </button>
                    ))}
                  </div>
                  <p className="mt-4 px-2 pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">
                    {t("Try asking")}
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-2">
                    {["PRADAN", "Chandrayaan-1 data", "AstroSat", "Aditya-L1", "ISDA"].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-teal-400/30 hover:text-white"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 text-[11px] text-slate-500">
                    <span className="flex items-center gap-2">
                      <Search className="h-3.5 w-3.5" /> {t("Search across the portal")}
                    </span>
                    <span className="hidden items-center gap-1 sm:flex">
                      <kbd className="rounded border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[9px]">⌘</kbd>
                      <kbd className="rounded border border-white/10 bg-black/30 px-1.5 py-0.5 font-mono text-[9px]">K</kbd>
                    </span>
                  </div>
                </div>
              ) : results.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <Search className="mx-auto h-6 w-6 text-slate-600" />
                  <p className="mt-3 font-site text-[14px] font-semibold text-white">{t("No matches found")}</p>
                  <p className="mt-1 text-[12px] text-slate-500">
                    {t("Try a mission name, a data service, or a document title.")}
                  </p>
                  <p className="mt-4 text-[11.5px] text-slate-400">
                    {t("You can also ask Chat ISSDC using the chat button.")}
                  </p>
                </div>
              ) : (
                <div>
                  {results.map((record, index) => {
                    const Icon = GROUP_ICONS[record.group];
                    return (
                      <button
                        key={record.id}
                        type="button"
                        data-index={index}
                        onClick={() => openResult(record)}
                        onMouseEnter={() => setActive(index)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                          active === index ? "bg-sci-500/15 ring-1 ring-inset ring-sci-400/25" : "hover:bg-white/[0.04]",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg border",
                            active === index
                              ? "border-sci-400/30 bg-sci-500/20 text-sci-200"
                              : "border-white/10 bg-white/[0.04] text-slate-400",
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-[12.5px] font-semibold text-white">{record.title}</span>
                            <span className="rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-slate-500">
                              {t(record.group)}
                            </span>
                            {record.meta && <span className="text-[9.5px] text-slate-500">{record.meta}</span>}
                          </span>
                          <span className="mt-0.5 line-clamp-1 block text-[11px] text-slate-400">{record.description}</span>
                        </span>
                        {active === index && <CornerDownLeft className="mt-2 h-3.5 w-3.5 shrink-0 text-sci-300" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 bg-black/20 px-4 py-2 text-[10px] text-slate-500">
              <span className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-white/10 bg-white/[0.04] px-1 py-0.5 font-mono text-[9px]">↑</kbd>
                  <kbd className="rounded border border-white/10 bg-white/[0.04] px-1 py-0.5 font-mono text-[9px]">↓</kbd>
                  {t("to navigate")}
                </span>
                <span className="hidden items-center gap-1 sm:flex">
                  <kbd className="rounded border border-white/10 bg-white/[0.04] px-1 py-0.5 font-mono text-[9px]">↵</kbd>
                  {t("to open")}
                </span>
              </span>
              <span className="flex items-center gap-1">
                <Database className="h-3 w-3" /> {t("Indexed across the portal")}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
