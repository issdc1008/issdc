import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  CalendarDays,
  CheckCircle2,
  FileText,
  Mail,
  Satellite,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { OFFICIAL } from "../data/site";
import { useSiteContent } from "../lib/content";
import { api } from "../lib/http";
import { formatDate, isEmail } from "../lib/site";
import { EmptyState, InlineNotice, PageHero, Reveal, SegmentedTabs, StatusPill } from "../components/site/ui";
import { cn } from "../lib/utils";

const FILTERS = ["All updates", "Data release", "Mission"] as const;

const CATEGORY_TONE = {
  "Data release": "info",
  "Portal update": "teal",
  Mission: "success",
  Preview: "warning",
} as const;

export function NewsPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All updates");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");

  const { announcements, missions, loading, error: contentError, refresh } = useSiteContent();
  const sorted = useMemo(
    () => [...announcements].sort((a, b) => b.date.localeCompare(a.date)),
    [announcements],
  );
  const visible = filter === "All updates" ? sorted : sorted.filter((item) => item.category === filter);

  const subscribe = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isEmail(email)) {
      setError("Enter a valid email address to continue.");
      return;
    }
    setError("");
    try {
      await api("/api/newsletter", { method: "POST", body: { email } });
      setSubscribed(true);
      setEmail("");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Subscription failed. Please try again.");
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="News & announcements"
        title={
          <>
            Official updates,
            <span className="block text-sci-300">straight from the source.</span>
          </>
        }
        description={
          <p>
            Data releases and mission notes are reproduced from official ISSDC announcements, each with a direct link
            to the original source.
          </p>
        }
        crumbs={[{ label: "News & Announcements" }]}
        aside={
          <div className="site-panel p-5">
            <div className="flex items-center justify-between">
              <span className="site-chip-blue">
                <BellRing className="h-3 w-3" /> Update digest
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">Email digest</span>
            </div>
            {subscribed ? (
              <div className="mt-3 flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                <div>
                  <p className="text-[12px] font-semibold text-white">Subscription received</p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">
                    This address is now registered for the ISSDC update digest.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={subscribe} className="mt-3">
                <label htmlFor="news-email" className="site-label">
                  Email address
                </label>
                <div className="flex gap-2">
                  <input
                    id="news-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.org"
                    className="site-input-dark"
                    autoComplete="email"
                  />
                  <button type="submit" className="btn-teal shrink-0 px-3 py-2" aria-label="Subscribe to the update digest">
                    <Mail className="h-4 w-4" />
                  </button>
                </div>
                {error && <p className="mt-1.5 text-[10px] text-rose-300">{error}</p>}
                <p className="mt-2 text-[9.5px] leading-relaxed text-slate-600">
                  We use this address only for ISSDC update notices.
                </p>
              </form>
            )}
          </div>
        }
      />

      <section className="site-container py-10 sm:py-12">
        {error && (
          <InlineNotice tone="warning" className="mb-4">
            {error}{" "}
            <button type="button" onClick={refresh} className="underline underline-offset-2">
              Try again
            </button>
          </InlineNotice>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedTabs options={FILTERS} value={filter} onChange={setFilter} />
          <p className="text-[10.5px] text-slate-500">
            <span className="font-semibold text-slate-300">{visible.length}</span> official announcements
          </p>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div>
            {loading ? (
              <div className="space-y-2.5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="h-32 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
                ))}
              </div>
            ) : visible.length === 0 ? (
              <EmptyState
                icon={<FileText className="h-5 w-5" />}
                title="No updates in this view"
                description="Switch the filter to see data releases or mission updates."
              />
            ) : (
              <div className="space-y-2.5">
                {visible.map((item, index) => {
                  const external = item.href.startsWith("http");
                  const content = (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill tone={CATEGORY_TONE[item.category]}>{item.category}</StatusPill>
                        <span className="flex items-center gap-1 text-[9.5px] text-slate-500">
                          <CalendarDays className="h-3 w-3" /> {formatDate(item.date)}
                        </span>
                      </div>
                      <h2 className="mt-2 font-site text-[16px] font-semibold leading-snug text-white group-hover:text-sci-100 sm:text-[17px]">
                        {item.title}
                      </h2>
                      <p className="mt-1.5 max-w-2xl text-[11.5px] leading-relaxed text-slate-400">{item.summary}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                        <span>{item.source}</span>
                        <span className="h-3 w-px bg-white/10" />
                        <span className="inline-flex items-center gap-1 text-sci-300">
                          {external ? "Read at source" : "Open update"}
                          {external ? <ArrowUpRight className="h-3 w-3" /> : <ArrowRight className="h-3 w-3" />}
                        </span>
                      </div>
                    </>
                  );

                  return (
                    <Reveal key={item.id} delay={Math.min(index * 0.03, 0.2)}>
                      {external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group block rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04] sm:p-5"
                        >
                          {content}
                        </a>
                      ) : (
                        <Link
                          to={item.href}
                          className="group block rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04] sm:p-5"
                        >
                          {content}
                        </Link>
                      )}
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="space-y-3">
            <div className="site-panel p-4">
              <p className="flex items-center gap-2 text-[12px] font-semibold text-white">
                <BellRing className="h-4 w-4 text-teal-300" /> Update types
              </p>
              <div className="mt-3 space-y-2">
                {[
                  ["Data release", "Mission products becoming available through PRADAN or a mission archive."],
                  ["Mission", "Science updates, observations and mission milestones."],
                  ["Portal update", "Changes to archive services and access routes."],
                ].map(([label, body]) => (
                  <div key={label} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
                    <p className="text-[10.5px] font-semibold text-slate-200">{label}</p>
                    <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-500">{body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="site-panel p-4">
              <p className="flex items-center gap-2 text-[12px] font-semibold text-white">
                <Satellite className="h-4 w-4 text-sci-300" /> Mission shortcuts
              </p>
              <div className="mt-3 space-y-1.5">
                {missions.slice(0, 5).map((mission) => (
                  <Link
                    key={mission.slug}
                    to={`/missions/${mission.slug}`}
                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[10.5px] text-slate-400 hover:bg-white/[0.04] hover:text-white"
                  >
                    {mission.name}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            </div>

            <InlineNotice tone="warning" icon={<Sparkles className="h-4 w-4" />}>
              Service availability can change. Confirm current details on the official ISSDC website before relying on
              a notice.
            </InlineNotice>

            <a
              href={OFFICIAL.issdc}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-[11px] font-semibold text-slate-300 hover:border-white/20 hover:text-white"
            >
              Visit the official ISSDC website <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </aside>
        </div>
      </section>
    </div>
  );
}
