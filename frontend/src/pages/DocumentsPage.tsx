import {
  ArrowUpRight,
  BookMarked,
  Download,
  ExternalLink,
  FileText,
  Filter,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { DOCUMENT_TYPES, OFFICIAL } from "../data/site";
import { useSiteContent } from "../lib/content";
import { EmptyState, InlineNotice, PageHero, Reveal, StatusPill } from "../components/site/ui";

const TYPE_ICON = {
  "Mission brochure": BookMarked,
  "Payload handbook": FileText,
  "Data guide": FileText,
  "Proposal document": FileText,
  "Research paper": FileText,
  Poster: FileText,
};

export function DocumentsPage() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<(typeof DOCUMENT_TYPES)[number]>("All types");
  const [mission, setMission] = useState("All missions");
  const { documents: allDocuments, loading, error, refresh } = useSiteContent();

  const missions = useMemo(
    () => ["All missions", ...Array.from(new Set(allDocuments.map((doc) => doc.mission)))],
    [allDocuments],
  );

  const documents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allDocuments.filter((doc) => {
      const matchesType = type === "All types" || doc.type === type;
      const matchesMission = mission === "All missions" || doc.mission === mission;
      const matchesQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.mission.toLowerCase().includes(q) ||
        doc.type.toLowerCase().includes(q);
      return matchesType && matchesMission && matchesQuery;
    });
  }, [allDocuments, query, type, mission]);

  const featured = allDocuments.filter((doc) => doc.type === "Payload handbook").slice(0, 3);

  return (
    <div>
      <PageHero
        eyebrow="Document archive"
        title={
          <>
            Read the handbook
            <span className="block text-sci-300">before the dataset.</span>
          </>
        }
        description={
          <p>
            Mission brochures, payload handbooks, data guides, proposal documents and research papers from the ISSDC
            archive. Every document here opens the official PDF hosted on issdc.gov.in.
          </p>
        }
        crumbs={[{ label: "Document Archive" }]}
        actions={
          <>
            <a href={OFFICIAL.issdc} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Official document archive <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <span className="site-chip">
              <ShieldCheck className="h-3 w-3" /> {allDocuments.length} official document links
            </span>
          </>
        }
        aside={
          <div className="site-panel p-5">
            <p className="site-eyebrow">Featured handbooks</p>
            <div className="mt-3 space-y-2">
              {featured.map((doc) => (
                <a
                  key={doc.id}
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04]"
                >
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-sci-300" />
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold text-slate-200">{doc.title}</p>
                    <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-500">
                      {doc.mission} · PDF
                    </p>
                  </div>
                  <Download className="ml-auto h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-teal-300" />
                </a>
              ))}
            </div>
          </div>
        }
      />

      <section className="site-container py-10 sm:py-12">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search documents by title, mission or type…"
              className="site-input-dark pl-9 pr-9"
              aria-label="Search documents"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-slate-500 hover:bg-white/10 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <select
                value={type}
                onChange={(event) => setType(event.target.value as (typeof DOCUMENT_TYPES)[number])}
                className="site-input-dark appearance-none pl-8 pr-8 text-[11.5px]"
                aria-label="Filter by document type"
              >
                {DOCUMENT_TYPES.map((option) => (
                  <option key={option} value={option} className="bg-navy-900">
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={mission}
              onChange={(event) => setMission(event.target.value)}
              className="site-input-dark text-[11.5px]"
              aria-label="Filter by mission"
            >
              {missions.map((option) => (
                <option key={option} value={option} className="bg-navy-900">
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 text-[10.5px] text-slate-500">
          <p>
            <span className="font-semibold text-slate-300">{documents.length}</span> of {allDocuments.length} documents
          </p>
          <p className="hidden sm:block">PDFs open on the official ISSDC website</p>
        </div>

        {error && (
          <InlineNotice tone="warning" className="mt-4">
            {error}{" "}
            <button type="button" onClick={refresh} className="underline underline-offset-2">
              Try again
            </button>
          </InlineNotice>
        )}

        {loading ? (
          <div className="mt-5 space-y-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-xl border border-white/[0.08] bg-white/[0.03]" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="No documents match"
              description="Try a mission name, a document type or a broader search."
              action={
                <button
                  type="button"
                  className="btn-ghost py-2 text-[12px]"
                  onClick={() => {
                    setQuery("");
                    setType("All types");
                    setMission("All missions");
                  }}
                >
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.08]">
            <div className="hidden grid-cols-[1fr_170px_150px_90px] gap-4 border-b border-white/[0.08] bg-white/[0.04] px-4 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-slate-500 lg:grid">
              <span>Document</span>
              <span>Type</span>
              <span>Mission</span>
              <span className="text-right">Open</span>
            </div>
            {documents.map((doc, index) => {
              const Icon = TYPE_ICON[doc.type];
              return (
                <Reveal key={doc.id} delay={Math.min(index * 0.02, 0.15)}>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid gap-2 border-b border-white/[0.06] px-4 py-3.5 transition-colors last:border-0 hover:bg-white/[0.035] lg:grid-cols-[1fr_170px_150px_90px] lg:items-center lg:gap-4"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-sci-400/20 bg-sci-500/10 text-sci-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold leading-snug text-slate-100 group-hover:text-white">
                          {doc.title}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-500">{doc.description}</p>
                      </div>
                    </div>
                    <div className="pl-12 lg:pl-0">
                      <StatusPill tone="neutral">{doc.type}</StatusPill>
                    </div>
                    <span className="pl-12 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500 lg:pl-0">
                      {doc.mission}
                    </span>
                    <span className="hidden items-center justify-end gap-1 text-[10px] font-semibold text-sci-300 lg:flex">
                      PDF <ExternalLink className="h-3 w-3" />
                    </span>
                  </a>
                </Reveal>
              );
            })}
          </div>
        )}

        <InlineNotice tone="info" className="mt-5" icon={<ShieldCheck className="h-4 w-4" />}>
          Document titles link directly to files under{" "}
          <a href={OFFICIAL.issdc} target="_blank" rel="noopener noreferrer" className="underline">
            issdc.gov.in
          </a>
          . If a link has moved, browse the official document archive.
        </InlineNotice>
      </section>
    </div>
  );
}
