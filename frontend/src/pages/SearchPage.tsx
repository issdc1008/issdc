import { ArrowRight, ArrowUpRight, CornerDownLeft, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { searchRecords, type SearchGroup, type SearchRecord } from "../data/search";
import { EmptyState, PageHero, StatusPill } from "../components/site/ui";

const GROUPS: SearchGroup[] = [
  "Missions",
  "Learning",
  "News",
  "Documents",
  "Publications",
  "Pages",
  "Events",
  "Portal",
];

const SUGGESTIONS = ["Chandrayaan", "AstroSat", "PRADAN", "Aditya-L1", "data guide", "XPoSat", "student portal"];

export function SearchPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const initial = params.get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const [active, setActive] = useState(0);
  const [results, setResults] = useState<SearchRecord[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const grouped = useMemo(() => {
    return GROUPS.map((group) => ({ group, items: results.filter((record) => record.group === group) })).filter(
      (entry) => entry.items.length > 0,
    );
  }, [results]);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError("");
      return;
    }
    let activeRequest = true;
    setSearching(true);
    setSearchError("");
    const timer = window.setTimeout(() => {
      searchRecords(term, 60)
        .then((records) => {
          if (activeRequest) setResults(records);
        })
        .catch((error: Error) => {
          if (activeRequest) setSearchError(error.message || "Search is temporarily unavailable.");
        })
        .finally(() => {
          if (activeRequest) setSearching(false);
        });
    }, 180);
    return () => {
      activeRequest = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    setQuery(params.get("q") ?? "");
  }, [params]);

  useEffect(() => setActive(0), [query]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setParams(query.trim() ? { q: query.trim() } : {});
  };

  const openRecord = (href: string, external?: boolean) => {
    if (external) {
      window.open(href, "_blank", "noopener,noreferrer");
    } else {
      navigate(href);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="Search"
        title="Search the whole portal"
        description={
          <p>
            Search missions, updates, official documents, publications, events and portal pages from one place.
          </p>
        }
        crumbs={[{ label: "Search" }]}
      />

      <section className="site-container py-10 sm:py-12">
        <form onSubmit={submit} className="relative mx-auto max-w-3xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-sci-300" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search missions, data services, documents, events…"
            className="w-full rounded-2xl border border-white/12 bg-white/[0.05] py-3.5 pl-12 pr-28 text-[14px] text-white placeholder:text-slate-500 transition-colors focus:border-sci-400/60 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-sci-400/20"
            aria-label="Search query"
            autoFocus
          />
          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setParams({});
                  inputRef.current?.focus();
                }}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button type="submit" className="btn-primary px-3 py-2 text-[11.5px]">
              Search
            </button>
          </div>
        </form>

        <div className="mx-auto mt-3 flex max-w-3xl flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[10px] text-slate-500">Try:</span>
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                setQuery(suggestion);
                setParams({ q: suggestion });
              }}
              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10.5px] text-slate-400 transition-colors hover:border-teal-400/30 hover:text-white"
            >
              {suggestion}
            </button>
          ))}
        </div>

        <div className="mx-auto mt-8 max-w-4xl">
          {query.trim() === "" ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
              <SlidersHorizontal className="mx-auto h-7 w-7 text-slate-600" />
              <p className="mt-3 font-site text-[16px] font-semibold text-white">Start typing to search</p>
              <p className="mx-auto mt-1 max-w-md text-[11.5px] leading-relaxed text-slate-500">
                Results include page content, mission summaries, announcements, document titles, publications and
                portal destinations.
              </p>
            </div>
          ) : searchError ? (
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="Search could not be completed"
              description={searchError}
            />
          ) : results.length === 0 ? (
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title={`No results for “${query.trim()}”`}
              description="Try a mission name, an archive service such as PRADAN, or a shorter phrase. You can also ask Chat ISSDC."
              action={
                <Link to="/assistant" className="btn-teal py-2 text-[12px]">
                  Ask the assistant <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
          ) : (
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] text-slate-500">
                  {searching && "Searching… "}
                  <span className="font-semibold text-slate-200">{results.length}</span> results for{" "}
                  <span className="text-slate-300">“{query.trim()}”</span>
                </p>
                <p className="hidden font-mono text-[9px] uppercase tracking-[0.12em] text-slate-600 sm:block">
                  Use Tab · Enter to open
                </p>
              </div>

              <div className="mt-4 space-y-6">
                {grouped.map((entry) => (
                  <div key={entry.group}>
                    <div className="flex items-center gap-2">
                      <h2 className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-sci-300">{entry.group}</h2>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[8px] text-slate-500">
                        {entry.items.length}
                      </span>
                      <span className="h-px flex-1 bg-white/[0.07]" />
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      {entry.items.map((record) => {
                        const external = record.external;
                        const content = (
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-[12.5px] font-semibold text-white">{record.title}</p>
                                {record.meta && <StatusPill tone="neutral">{record.meta}</StatusPill>}
                              </div>
                              <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                                {record.description}
                              </p>
                            </div>
                            {external ? (
                              <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-sci-300" />
                            ) : (
                              <CornerDownLeft className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-sci-300" />
                            )}
                          </div>
                        );
                        return external ? (
                          <a
                            key={record.id}
                            href={record.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group block rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04]"
                          >
                            {content}
                          </a>
                        ) : (
                          <Link
                            key={record.id}
                            to={record.href}
                            className="group block rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-3 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04]"
                          >
                            {content}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mx-auto mt-10 flex max-w-4xl flex-col items-start justify-between gap-3 rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-site text-[14px] font-semibold text-white">Can&rsquo;t find it?</p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Ask the virtual assistant in natural language, or browse the official site map.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to="/assistant" className="btn-teal py-2 text-[11.5px]">
              Virtual assistant
            </Link>
            <a
              href="https://www.issdc.gov.in/sitemap.html"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost py-2 text-[11.5px]"
            >
              Official sitemap <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
