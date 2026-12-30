import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  FileText,
  Filter,
  GitPullRequest,
  Search,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSiteContent } from "../lib/content";
import { EmptyState, InlineNotice, PageHero, Reveal, SectionHeading, SegmentedTabs, StatusPill } from "../components/site/ui";

const TYPES = ["All records", "Research paper", "Conference paper", "Technical note"] as const;

const WORKFLOW = [
  {
    icon: FileText,
    title: "Prepare",
    body: "Structured metadata connects the manuscript to a mission, instrument and dataset. Authors confirm usage rights.",
  },
  {
    icon: Send,
    title: "Submit",
    body: "The submission is checked for completeness and routed to an editor. Status is visible in the author dashboard.",
  },
  {
    icon: GitPullRequest,
    title: "Review",
    body: "Reviewers assess the science, data provenance and reproducibility. Revision requests are tracked stage by stage.",
  },
  {
    icon: FileCheck2,
    title: "Publish",
    body: "Accepted records receive a stable identifier and link back to the underlying mission data and documentation.",
  },
];

const AUTHOR_BENEFITS = [
  "Mission-linked publication records",
  "Transparent submission stages",
  "Structured data and method metadata",
  "Links to archived datasets and documents",
  "Reviewer and editor communication in one place",
  "A permanent connection between paper and mission",
];

export function VigyaanPage() {
  const [type, setType] = useState<(typeof TYPES)[number]>("All records");
  const [query, setQuery] = useState("");
  const [mission, setMission] = useState("All missions");
  const { publications, loading, error, refresh } = useSiteContent();

  const missionOptions = useMemo(
    () => ["All missions", ...Array.from(new Set(publications.map((paper) => paper.mission)))],
    [publications],
  );

  const papers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publications.filter((paper) => {
      const matchesType = type === "All records" || paper.type === type;
      const matchesMission = mission === "All missions" || paper.mission === mission;
      const matchesQuery =
        !q ||
        paper.title.toLowerCase().includes(q) ||
        paper.venue.toLowerCase().includes(q) ||
        paper.summary.toLowerCase().includes(q) ||
        paper.mission.toLowerCase().includes(q);
      return matchesType && matchesMission && matchesQuery;
    });
  }, [publications, type, mission, query]);

  return (
    <div>
      <PageHero
        eyebrow="VIGYAAN · Publication portal"
        title={
          <>
            Where mission data
            <span className="block text-sci-300">becomes research.</span>
          </>
        }
        description={
          <p>
            VIGYAAN is the publication space for research built on Indian space science data. Browse records, connect
            papers to missions, and follow a transparent manuscript workflow.
          </p>
        }
        crumbs={[{ label: "VIGYAAN" }]}
        actions={
          <>
            <Link to="/portal/author" className="btn-primary">
              <Users className="h-4 w-4" /> Author dashboard
            </Link>
            <Link to="/register?role=author" className="btn-ghost">
              Create author account
            </Link>
          </>
        }
        aside={
          <div className="site-panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-500">Record workflow</span>
              <StatusPill tone="info">VIGYAAN</StatusPill>
            </div>
            <div className="p-4">
              <p className="text-[11.5px] font-semibold leading-snug text-white">
                Submit, review and publish mission-linked research
              </p>
              <p className="mt-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-sci-300">
                Author workspace · VIGYAAN
              </p>
              <p className="mt-2 line-clamp-3 text-[10.5px] leading-relaxed text-slate-500">
                Authors create a draft, add mission context and follow every editorial stage from one dashboard.
              </p>
            </div>
          </div>
        }
      />

      {/* browse */}
      <section className="site-container py-10 sm:py-12">
        <SectionHeading
          eyebrow="Browse records"
          title="Research connected to the archive"
          description="Published research hosted by ISSDC, connected to the mission and data products it uses."
        />

        <div className="mt-5 flex flex-col gap-3">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <SegmentedTabs options={TYPES} value={type} onChange={setType} />
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <select
                  value={mission}
                  onChange={(event) => setMission(event.target.value)}
                  className="site-input-dark appearance-none pl-8 pr-8 text-[11.5px]"
                  aria-label="Filter by mission"
                >
                  {missionOptions.map((option) => (
                    <option key={option} value={option} className="bg-navy-900">
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="relative sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search titles, venues…"
                  className="site-input-dark pl-8 text-[11.5px]"
                  aria-label="Search publications"
                />
              </div>
            </div>
          </div>
          <p className="text-[10.5px] text-slate-500">
            <span className="font-semibold text-slate-300">{papers.length}</span> record
            {papers.length === 1 ? "" : "s"} shown
          </p>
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
          <div className="mt-4 space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
            ))}
          </div>
        ) : papers.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No publication records match"
              description="Try a different type, mission or search term."
              action={
                <button
                  type="button"
                  className="btn-ghost py-2 text-[12px]"
                  onClick={() => {
                    setType("All records");
                    setMission("All missions");
                    setQuery("");
                  }}
                >
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-3">
            {papers.map((paper, index) => (
              <Reveal key={paper.id} delay={Math.min(index * 0.035, 0.2)}>
                <article className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04] sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill tone="info">{paper.type}</StatusPill>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-400">
                      {paper.mission}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {paper.venue} · {paper.year}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-site text-[15px] font-semibold leading-snug text-white group-hover:text-sci-100 sm:text-[16px]">
                    {paper.title}
                  </h3>
                  <p className="mt-1.5 max-w-3xl text-[11.5px] leading-relaxed text-slate-400">{paper.summary}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    {paper.url ? (
                      <a
                        href={paper.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="site-link-arrow text-[10.5px]"
                      >
                        Open official document <ArrowUpRight className="h-3 w-3" />
                      </a>
                    ) : (
                      <Link to="/portal/author" className="site-link-arrow text-[10.5px]">
                        Author dashboard <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                    <Link to="/documents" className="text-[10.5px] text-slate-500 hover:text-slate-300">
                      Related documents →
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* workflow */}
      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <SectionHeading
            eyebrow="Submission workflow"
            title="A transparent path from draft to publication"
            description="The workflow mirrors common editorial stages, with every step visible to the author."
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} delay={index * 0.05}>
                  <div className="relative h-full rounded-2xl border border-white/[0.08] bg-navy-900/60 p-5">
                    <div className="flex items-center justify-between">
                      <span className="grid h-9 w-9 place-items-center rounded-xl border border-sci-400/20 bg-sci-500/10 text-sci-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.16em] text-slate-600">0{index + 1}</span>
                    </div>
                    <p className="mt-3 font-site text-[14px] font-semibold text-white">{step.title}</p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{step.body}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* author CTA */}
      <section className="site-container py-12 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="For authors"
              title="Publish with the mission context intact"
              description="VIGYAAN is designed to keep the link between a paper, its data and the mission that produced it."
            />
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {AUTHOR_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                  {benefit}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/portal/author" className="btn-primary">
                Author workspace <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/login?role=author" className="btn-ghost">
                Sign in
              </Link>
              <Link to="/register?role=author" className="btn-ghost">
                Create author account
              </Link>
            </div>
          </div>

          <Reveal delay={0.06}>
            <div className="site-panel p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="site-eyebrow">Author workspace</p>
                  <p className="mt-1 font-site text-[15px] font-semibold text-white">Create, track, publish</p>
                </div>
                <StatusPill tone="info" dot>
                  VIGYAAN
                </StatusPill>
              </div>
              <p className="mt-3 text-[11.5px] leading-snug text-slate-300">
                Every manuscript stays connected to its mission, instrument and archived data products.
              </p>
              <div className="mt-4 space-y-2.5">
                {[
                  ["Draft with structured metadata", true],
                  ["Submit for editorial screening", true],
                  ["Peer review and revision", true],
                  ["Publication with a stable record", false],
                ].map(([label, done], index) => (
                  <div key={label as string} className="flex items-center gap-2.5">
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                        done
                          ? "border-teal-400/30 bg-teal-400/15 text-teal-200"
                          : "border-white/15 bg-white/[0.04] text-slate-600"
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-3 w-3" /> : <span className="font-mono text-[8px]">{index + 1}</span>}
                    </span>
                    <span className="text-[10.5px] text-slate-300">{label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-sci-400/15 bg-sci-500/[0.06] p-3 text-[10px] leading-relaxed text-slate-400">
                <Sparkles className="mr-1 inline h-3 w-3 text-sci-300" />
                Authors create and track their own submissions in the author dashboard. Editors manage review
                stages from the administration workspace.
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-white/[0.06] bg-[#030a13]/55">
        <div className="site-container py-4 text-[10px] text-slate-500">
          {publications.length} publication records are indexed. Papers link to documents hosted on issdc.gov.in or the
          publisher's site.
        </div>
      </section>
    </div>
  );
}
