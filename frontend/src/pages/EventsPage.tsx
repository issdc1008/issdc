import { ArrowRight, ArrowUpRight, CalendarDays, ExternalLink } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { OFFICIAL } from "../data/site";
import { useSiteContent } from "../lib/content";
import { formatDate } from "../lib/site";
import { EmptyState, InlineNotice, PageHero, Reveal, SegmentedTabs, StatusPill } from "../components/site/ui";

const FILTERS = ["All updates", "Data release", "Announcement"] as const;

const SOURCES = [
  { label: "Official ISSDC announcements", url: OFFICIAL.issdc },
  { label: "ISRO Science Data Archive", url: OFFICIAL.isda },
  { label: "PRADAN data portal", url: OFFICIAL.pradan },
];

export function EventsPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All updates");
  const { events, loading, error, refresh } = useSiteContent();

  const updates = useMemo(
    () =>
      [...events]
        .filter((item) => filter === "All updates" || item.category === filter)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [events, filter],
  );

  return (
    <div>
      <PageHero
        eyebrow="Events & webinars"
        title={
          <>
            Official releases,
            <span className="block text-teal-300">dated and linked.</span>
          </>
        }
        description={
          <p>
            Data releases and announcements reproduced from the official ISSDC website. Each entry shows its original
            posting date and links to the official source.
          </p>
        }
        crumbs={[{ label: "Events & Webinars" }]}
        actions={
          <>
            <Link to="/news" className="btn-primary">
              News & announcements <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a href={OFFICIAL.issdc} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              Official ISSDC <ArrowUpRight className="h-3 w-3" />
            </a>
          </>
        }
        aside={
          <div className="site-panel p-5">
            <span className="site-chip-teal">
              <CalendarDays className="h-3 w-3" /> Official updates
            </span>
            <p className="mt-3 font-site text-[17px] font-semibold text-white">
              {events.length} sourced announcements
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              Dates are the posting dates on issdc.gov.in. Open the source link for current availability and download
              instructions.
            </p>
          </div>
        }
      />

      <section className="site-container py-10 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedTabs options={FILTERS} value={filter} onChange={setFilter} />
          <p className="text-[10.5px] text-slate-500">Sorted by official posting date, newest first</p>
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
          <div className="mt-5 space-y-2.5">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
            ))}
          </div>
        ) : updates.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" />}
              title="No updates in this category"
              description="Try another filter to see the official announcements."
              action={
                <button type="button" className="btn-ghost py-2 text-[12px]" onClick={() => setFilter("All updates")}>
                  View all updates
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-5 space-y-2.5">
            {updates.map((item, index) => (
              <Reveal key={item.id} delay={Math.min(index * 0.04, 0.2)}>
                <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 transition-colors hover:border-teal-400/20 hover:bg-white/[0.04] sm:flex-row sm:items-center sm:p-5">
                  <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-white/10 bg-navy-950/50 py-2.5">
                    <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                      {new Date(item.date).toLocaleDateString("en-IN", { month: "short" })}
                    </span>
                    <span className="font-site text-[24px] font-bold leading-none text-white">
                      {new Date(item.date).getDate()}
                    </span>
                    <span className="mt-0.5 font-mono text-[8px] text-slate-600">
                      {new Date(item.date).getFullYear()}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone="teal">{item.category}</StatusPill>
                      <StatusPill tone="neutral">Official source</StatusPill>
                      <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-500">
                        {item.source}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-site text-[15px] font-semibold text-white">{item.title}</h2>
                    <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-slate-400">{item.summary}</p>
                    <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-600">
                      Posted {formatDate(item.date)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:w-40">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-teal py-2 text-center text-[11px]"
                    >
                      Open source <ExternalLink className="h-3 w-3" />
                    </a>
                    <p className="text-center text-[9px] text-slate-600">issdc.gov.in / PRADAN</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container grid gap-6 py-12 sm:py-14 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="site-eyebrow">Official sources</p>
            <h2 className="mt-2 font-site text-[24px] font-semibold text-white">Check the primary pages</h2>
            <p className="mt-2 max-w-lg text-[12px] leading-relaxed text-slate-400">
              Release notes, cycles and joining details change. Use these official pages for the current position.
            </p>
            <div className="mt-4 space-y-2">
              {SOURCES.map((source) => (
                <a
                  key={source.label}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3 transition-colors hover:border-teal-400/25"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal-300" />
                  <span className="text-[11px] font-semibold text-slate-200 group-hover:text-white">
                    {source.label}
                  </span>
                  <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-slate-600 group-hover:text-teal-300" />
                </a>
              ))}
            </div>
          </div>

          <div className="site-panel p-5">
            <p className="site-eyebrow">About these updates</p>
            <h3 className="mt-1.5 font-site text-[18px] font-semibold text-white">Mirrored from official notices</h3>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
              Titles, dates and descriptions here are taken from the official ISSDC announcements archive. They are not
              a booking system, and no registration is created on this site.
            </p>
            <InlineNotice tone="warning" className="mt-4">
              Service availability can change. Confirm current data access on issdc.gov.in before relying on a release.
            </InlineNotice>
          </div>
        </div>
      </section>
    </div>
  );
}
