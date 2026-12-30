import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Database,
  ExternalLink,
  FileText,
  Info,
  Rocket,
  Satellite,
  ShieldCheck,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { OFFICIAL } from "../data/site";
import { useSiteContent } from "../lib/content";
import { PageHero, Reveal, StatusPill } from "../components/site/ui";

export function MissionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { missions, documents: allDocuments, loading } = useSiteContent();
  const mission = missions.find((item) => item.slug === slug);

  if (loading && !mission) {
    return (
      <div className="site-container py-20">
        <div className="mx-auto h-8 w-64 animate-pulse rounded-lg bg-white/[0.06]" />
        <div className="mx-auto mt-4 h-4 w-96 max-w-full animate-pulse rounded bg-white/[0.04]" />
      </div>
    );
  }

  if (!mission) {
    return (
      <div className="site-container py-20 text-center">
        <p className="site-eyebrow">Mission not found</p>
        <h1 className="mt-2 font-site text-3xl font-semibold text-white">This mission page does not exist.</h1>
        <p className="mx-auto mt-2 max-w-md text-[13px] text-slate-400">
          The archive may not include this mission, or the link may be incomplete.
        </p>
        <Link to="/missions" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to missions
        </Link>
      </div>
    );
  }

  const documents = allDocuments.filter(
    (document) => document.mission === mission.name || document.mission === mission.shortName,
  );
  const related = missions
    .filter((item) => item.category === mission.category && item.slug !== mission.slug)
    .slice(0, 3);

  return (
    <div>
      <PageHero
        eyebrow={`${mission.category} mission`}
        title={mission.name}
        description={<p>{mission.summary}</p>}
        crumbs={[{ label: "Missions", to: "/missions" }, { label: mission.name }]}
        actions={
          <>
            <a href={mission.dataUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <Database className="h-4 w-4" /> {mission.dataLabel}
            </a>
            <a href={mission.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              Official mission page <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </>
        }
        aside={
          <div className="site-panel overflow-hidden p-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-navy-800">
              <img src={mission.image} alt={mission.imageAlt} className="h-full w-full object-cover" loading="eager" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030a13]/85 via-transparent to-transparent" />
              <div className="on-image absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
                <StatusPill tone={mission.status === "Data available" ? "teal" : "info"} dot>
                  {mission.status}
                </StatusPill>
                <StatusPill tone="neutral">{mission.launchVehicle}</StatusPill>
              </div>
            </div>
            <div className="flex items-center justify-between px-2 py-2 text-[10px] text-slate-500">
              <span className="font-mono uppercase tracking-[0.12em]">Official mission imagery</span>
              <a href={mission.officialUrl} target="_blank" rel="noopener noreferrer" className="hover:text-slate-300">
                Source <ArrowUpRight className="inline h-2.5 w-2.5" />
              </a>
            </div>
          </div>
        }
      />

      {/* facts */}
      <section className="border-b border-white/[0.07] bg-[#030a13]/45">
        <div className="site-container grid grid-cols-2 gap-px overflow-hidden rounded-none py-0 sm:grid-cols-4">
          {mission.facts.map((fact) => (
            <div key={fact.label} className="px-3 py-4 sm:px-4">
              <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-slate-500">{fact.label}</p>
              <p className="mt-1 font-site text-[13px] font-semibold text-white">{fact.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="site-container py-10 sm:py-12">
        <div className="grid gap-9 lg:grid-cols-[1.18fr_0.82fr] lg:gap-10">
          <div>
            <div>
              <p className="site-eyebrow">Overview</p>
              <h2 className="mt-2 font-site text-[24px] font-semibold tracking-tight text-white">
                The mission and its science
              </h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-300/80">{mission.overview}</p>
            </div>

            <div className="mt-8">
              <p className="site-eyebrow">Science objectives</p>
              <ul className="mt-3 space-y-2.5">
                {mission.objectives.map((objective) => (
                  <li key={objective} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
                    <span className="text-[12.5px] leading-relaxed text-slate-300/85">{objective}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="site-eyebrow">Payload suite</p>
                  <h3 className="mt-1.5 font-site text-[18px] font-semibold text-white">
                    Instruments and experiments
                  </h3>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
                  {mission.payloads.length} listed
                </span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {mission.payloads.map((payload, index) => (
                  <div
                    key={payload}
                    className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2.5"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-sci-400/20 bg-sci-500/10 font-mono text-[9px] text-sci-200">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[11.5px] leading-snug text-slate-300">{payload}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sci-300" />
                <p className="text-[11px] leading-relaxed text-slate-400">
                  Mission descriptions are adapted from official ISSDC mission pages. Payload and data product details
                  can change; consult the official mission page, payload handbook and data guidelines before using the
                  archive.
                </p>
              </div>
            </div>
          </div>

          <aside className="space-y-3">
            <div className="site-panel overflow-hidden">
              <div className="border-b border-white/[0.08] px-4 py-3">
                <p className="flex items-center gap-2 text-[12px] font-semibold text-white">
                  <Database className="h-4 w-4 text-teal-300" /> Access the data
                </p>
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-400">Launch</span>
                  <span className="font-medium text-slate-200">{mission.launch}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-400">Launch vehicle</span>
                  <span className="font-medium text-slate-200">{mission.launchVehicle}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-400">Category</span>
                  <span className="font-medium text-slate-200">{mission.category}</span>
                </div>
                <a
                  href={mission.dataUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full py-2 text-[11.5px]"
                >
                  {mission.dataLabel} <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <Link to="/data" className="btn-ghost w-full py-2 text-[11.5px]">
                  How data access works
                </Link>
              </div>
            </div>

            <div className="site-panel p-4">
              <p className="flex items-center gap-2 text-[12px] font-semibold text-white">
                <FileText className="h-4 w-4 text-sci-300" /> Related documents
              </p>
              {documents.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {documents.slice(0, 5).map((document) => (
                    <li key={document.id}>
                      <a
                        href={document.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start gap-2 text-[11px] leading-snug text-slate-400 hover:text-white"
                      >
                        <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-slate-600 group-hover:text-sci-300" />
                        <span>
                          {document.title}
                          <span className="mt-0.5 block text-[9px] text-slate-600">{document.type}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                  No documents are indexed for this mission yet. Browse the full document archive
                  for mission handbooks and guides.
                </p>
              )}
              <Link to="/documents" className="site-link-arrow mt-3 text-[10.5px]">
                Document archive <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
              <p className="flex items-center gap-2 text-[12px] font-semibold text-white">
                <ShieldCheck className="h-4 w-4 text-teal-300" /> Official sources
              </p>
              <div className="mt-2.5 space-y-1.5">
                <a
                  href={mission.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 text-[11px] text-slate-400 hover:text-white"
                >
                  ISSDC mission page <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href={OFFICIAL.isro}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 text-[11px] text-slate-400 hover:text-white"
                >
                  ISRO <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href={OFFICIAL.pradan}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 text-[11px] text-slate-400 hover:text-white"
                >
                  PRADAN <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <div className="mt-12 border-t border-white/[0.07] pt-8">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="site-eyebrow">Continue exploring</p>
                <h2 className="mt-1.5 font-site text-[20px] font-semibold text-white">More {mission.category.toLowerCase()} missions</h2>
              </div>
              <Link to="/missions" className="site-link-arrow text-[11px]">
                All missions <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  to={`/missions/${item.slug}`}
                  className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04]"
                >
                  <img
                    src={item.image}
                    alt=""
                    className="h-12 w-14 shrink-0 rounded-lg object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-white">{item.name}</p>
                    <p className="mt-0.5 truncate font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-500">
                      {item.launch}
                    </p>
                  </div>
                  <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-sci-300" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
