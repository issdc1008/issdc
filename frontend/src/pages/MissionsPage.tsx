import { ArrowRight, ArrowUpRight, Database, Filter, Orbit, Search, Telescope, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MISSION_CATEGORIES, type MissionCategory } from "../data/site";
import { useSiteContent } from "../lib/content";
import { EmptyState, InlineNotice, PageHero, Reveal, SegmentedTabs, StatusPill } from "../components/site/ui";
import { cn } from "../lib/utils";

const CATEGORY_BLURB: Record<MissionCategory, string> = {
  Lunar: "Mapping the Moon's surface, chemistry and environment.",
  Planetary: "India's first steps beyond Earth orbit.",
  Astronomy: "Observations of the high-energy and ultraviolet universe.",
  Solar: "Continuous views of the Sun and its activity.",
  "Earth & Climate": "Water cycle, oceans and atmosphere from orbit.",
  Technology: "Instruments and payloads that extend mission capability.",
};

const CATEGORY_ICON = {
  Lunar: Orbit,
  Planetary: Orbit,
  Astronomy: Telescope,
  Solar: Telescope,
  "Earth & Climate": Database,
  Technology: Database,
};

export function MissionsPage() {
  const [category, setCategory] = useState<"All" | MissionCategory>("All");
  const [query, setQuery] = useState("");
  const { missions: allMissions, loading, error, refresh } = useSiteContent();

  const missions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allMissions.filter((mission) => {
      const matchesCategory = category === "All" || mission.category === category;
      const matchesQuery =
        !q ||
        mission.name.toLowerCase().includes(q) ||
        mission.shortName.toLowerCase().includes(q) ||
        mission.summary.toLowerCase().includes(q) ||
        mission.payloads.some((payload) => payload.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [allMissions, category, query]);

  return (
    <div>
      <PageHero
        eyebrow="Mission archive"
        title={
          <>
            Every mission leaves
            <span className="block text-sci-300">a scientific record.</span>
          </>
        }
        description={
          <p>
            Browse lunar, planetary, astronomy, solar, Earth-science and technology missions whose data is archived
            and served by ISSDC. Each mission page links to the official mission information and the appropriate data
            route.
          </p>
        }
        crumbs={[{ label: "Missions" }]}
        aside={
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: String(allMissions.length), label: "Missions" },
              { value: String(allMissions.filter((m) => m.status === "Data available").length), label: "Data available" },
              { value: String(MISSION_CATEGORIES.length - 1), label: "Categories" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-center">
                <p className="font-site text-[24px] font-semibold text-white">{stat.value}</p>
                <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.13em] text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        }
      />

      <section className="site-container py-10 sm:py-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <SegmentedTabs options={MISSION_CATEGORIES} value={category} onChange={setCategory} />
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search missions or payloads…"
              className="site-input-dark pl-9 pr-9"
              aria-label="Search missions"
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
        </div>

        {error && (
          <InlineNotice tone="warning" className="mt-4">
            {error}{" "}
            <button type="button" onClick={refresh} className="underline underline-offset-2">
              Try again
            </button>
          </InlineNotice>
        )}

        <div className="mt-4 flex items-center justify-between gap-3 text-[11px] text-slate-500">
          <p className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5" />
            Showing <span className="font-semibold text-slate-300">{missions.length}</span> of {allMissions.length} missions
          </p>
          <p className="hidden sm:block">Mission facts follow official ISSDC/ISRO information.</p>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-[360px] animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
            ))}
          </div>
        ) : missions.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="No missions match this filter"
              description="Try another category or search for a mission name such as Chandrayaan, AstroSat or Aditya-L1."
              action={
                <button
                  type="button"
                  className="btn-ghost py-2 text-[12px]"
                  onClick={() => {
                    setCategory("All");
                    setQuery("");
                  }}
                >
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {missions.map((mission, index) => {
              const Icon = CATEGORY_ICON[mission.category];
              return (
                <Reveal key={mission.slug} delay={Math.min(index * 0.035, 0.2)}>
                  <Link
                    to={`/missions/${mission.slug}`}
                    className="group site-panel card-hover flex h-full flex-col overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-2 px-4 pt-3.5">
                      <span className="rounded-full border border-white/15 bg-black/40 px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-white">
                        {mission.category}
                      </span>
                      <span className="flex items-center gap-1.5">
                        {mission.status === "Data available" && <StatusPill tone="teal">Data</StatusPill>}
                        <Icon className="h-4 w-4 shrink-0 text-sci-200/70" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Enlarged mission name above the image, as on the official ISSDC site. */}
                    <h3 className="mt-2 px-4 text-center font-site text-[21px] font-semibold leading-tight tracking-tight text-[#ffc6d9] transition-colors group-hover:text-white sm:text-[23px]">
                      {mission.name}
                    </h3>

                    <div className="relative mt-2.5 aspect-[16/10] overflow-hidden bg-navy-800">
                      <img
                        src={mission.image}
                        alt={mission.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#030a13]/80 via-transparent to-transparent" />
                      <p className="on-image absolute inset-x-0 bottom-0 p-3 font-mono text-[8.5px] uppercase tracking-[0.12em] text-slate-200/90">
                        {mission.launch} · {mission.launchVehicle}
                      </p>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="line-clamp-3 text-[11.5px] leading-relaxed text-slate-400">{mission.summary}</p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {mission.payloads.slice(0, 3).map((payload) => (
                          <span
                            key={payload}
                            className="max-w-full truncate rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] text-slate-500"
                          >
                            {payload}
                          </span>
                        ))}
                        {mission.payloads.length > 3 && (
                          <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] text-slate-500">
                            +{mission.payloads.length - 3}
                          </span>
                        )}
                      </div>
                      <span className="mt-auto flex items-center justify-between pt-3.5 text-[10.5px] font-semibold text-sci-300">
                        Mission details
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <p className="font-site text-[14px] font-semibold text-white">Not sure where a mission's data lives?</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
            Data & Services explains PRADAN, ISDA, mission browsers and the access conditions that apply to different
            product levels.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/data" className="btn-primary py-2 text-[11.5px]">
              Data & services <ArrowRight className="h-3.5 w-3.5" />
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
