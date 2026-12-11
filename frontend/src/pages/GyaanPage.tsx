import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  PlayCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LEARNING_PATHS, MISSIONS, type LearningPath } from "../data/site";
import { EmptyState, PageHero, Reveal, SectionHeading, SegmentedTabs } from "../components/site/ui";
import { cn } from "../lib/utils";

const LEVELS = ["All levels", "Foundation", "Intermediate", "Advanced"] as const;

const EDUCATORS = [
  {
    icon: PlayCircle,
    title: "Mission explainers",
    body: "Short, structured introductions to India's lunar, planetary, astronomy and solar missions.",
  },
  {
    icon: Layers,
    title: "Classroom pathways",
    body: "Suggested sequences that connect a science topic to missions, instruments and real data.",
  },
  {
    icon: BookOpen,
    title: "Reading list",
    body: "Brochures, payload handbooks and data guides that are suitable for guided reading.",
  },
  {
    icon: Users,
    title: "Discussion prompts",
    body: "Questions that help learners connect mission design, instruments and scientific questions.",
  },
];

const ACCENTS: Record<LearningPath["accent"], { border: string; badge: string; bar: string }> = {
  teal: {
    border: "border-teal-400/20 hover:border-teal-300/35",
    badge: "border-teal-400/25 bg-teal-400/10 text-teal-200",
    bar: "bg-teal-400",
  },
  blue: {
    border: "border-sci-400/20 hover:border-sci-300/35",
    badge: "border-sci-400/25 bg-sci-400/10 text-sci-200",
    bar: "bg-sci-400",
  },
  saffron: {
    border: "border-saffron-400/20 hover:border-saffron-300/35",
    badge: "border-saffron-400/25 bg-saffron-400/10 text-saffron-200",
    bar: "bg-saffron-400",
  },
};

export function GyaanPage() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("All levels");
  const [openPath, setOpenPath] = useState<string | null>(LEARNING_PATHS[0]?.id ?? null);

  const paths = useMemo(
    () => LEARNING_PATHS.filter((path) => level === "All levels" || path.level === level),
    [level],
  );

  return (
    <div>
      <PageHero
        eyebrow="GYAAN · Learning portal concept"
        title={
          <>
            Understand the mission
            <span className="block text-teal-300">before the dataset.</span>
          </>
        }
        description={
          <p>
            GYAAN is a concept learning space for students and educators. It brings mission explainers, guided pathways
            and classroom-ready material together with the ISSDC archive. All learning content here is illustrative.
          </p>
        }
        crumbs={[{ label: "GYAAN" }]}
        actions={
          <>
            <Link to="/portal/student" className="btn-teal">
              <GraduationCap className="h-4 w-4" /> Student dashboard
            </Link>
            <Link to="/missions" className="btn-ghost">
              Browse missions <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
        aside={
          <div className="site-panel p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="site-chip-teal">
                <Sparkles className="h-3 w-3" /> Concept portal
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                {LEARNING_PATHS.length} pathways
              </span>
            </div>
            <p className="mt-3 font-site text-[17px] font-semibold text-white">A guided way into space science</p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">
              Start with a pathway, follow the modules, then use the mission archive to see how the science becomes
              data.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { value: String(LEVELS.length - 1), label: "Levels" },
                { value: String(LEARNING_PATHS.reduce((total, path) => total + path.modules.length, 0)), label: "Modules" },
                { value: String(MISSIONS.length), label: "Missions" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5 text-center">
                  <p className="font-site text-[16px] font-semibold text-white">{stat.value}</p>
                  <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        }
      />

      <section className="site-container py-10 sm:py-12">
        <SectionHeading
          eyebrow="Learning pathways"
          title="Choose a path and follow it through"
          description="Each pathway combines mission context, instruments and a route to real archive documentation. Sample content."
          action={<SegmentedTabs options={LEVELS} value={level} onChange={setLevel} />}
        />

        {paths.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={<BookOpen className="h-5 w-5" />}
              title="No pathways at this level"
              description="Try another level or view all learning pathways."
              action={
                <button type="button" className="btn-ghost py-2 text-[12px]" onClick={() => setLevel("All levels")}>
                  View all levels
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-3 lg:grid-cols-2">
            {paths.map((path, index) => {
              const accent = ACCENTS[path.accent];
              const isOpen = openPath === path.id;
              const related = MISSIONS.filter((mission) => path.missionSlugs.includes(mission.slug));
              return (
                <Reveal key={path.id} delay={Math.min(index * 0.04, 0.2)}>
                  <div className={cn("rounded-2xl border bg-white/[0.025] transition-colors", accent.border)}>
                    <button
                      type="button"
                      className="w-full p-5 text-left"
                      aria-expanded={isOpen}
                      onClick={() => setOpenPath(isOpen ? null : path.id)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em]", accent.badge)}>
                            {path.level}
                          </span>
                          <h3 className="mt-2.5 font-site text-[18px] font-semibold text-white">{path.title}</h3>
                        </div>
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300">
                          <BookOpen className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-2 text-[11.5px] leading-relaxed text-slate-400">{path.description}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {path.duration}
                        </span>
                        <span>{path.modules.length} modules</span>
                        <span className="flex items-center gap-1">
                          {related.map((mission) => (
                            <span key={mission.slug} className="rounded-full bg-white/[0.05] px-1.5 py-0.5">
                              {mission.shortName}
                            </span>
                          ))}
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-white/[0.07] px-5 pb-5 pt-4">
                        <ol className="space-y-2.5">
                          {path.modules.map((module, moduleIndex) => (
                            <li key={module} className="flex items-start gap-2.5">
                              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] font-mono text-[9px] text-slate-300">
                                {moduleIndex + 1}
                              </span>
                              <span className="pt-0.5 text-[11.5px] leading-snug text-slate-300">{module}</span>
                              {moduleIndex === 0 && (
                                <span className="ml-auto shrink-0 rounded-full border border-teal-400/20 bg-teal-400/10 px-2 py-0.5 text-[8.5px] uppercase tracking-wider text-teal-200">
                                  Start here
                                </span>
                              )}
                            </li>
                          ))}
                        </ol>
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <Link to="/portal/student" className="btn-teal py-2 text-[11px]">
                            Open in student portal <ArrowRight className="h-3 w-3" />
                          </Link>
                          <Link to="/documents" className="btn-ghost py-2 text-[11px]">
                            Related documents
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>

      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-start">
            <div>
              <SectionHeading
                eyebrow="Mission explainers"
                title="Start with a mission you are curious about"
                description="Short introductions connect the science question to the spacecraft, instruments and data."
              />
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {MISSIONS.filter((mission) => mission.featured)
                  .slice(0, 6)
                  .map((mission) => (
                    <Link
                      key={mission.slug}
                      to={`/missions/${mission.slug}`}
                      className="group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-2.5 transition-colors hover:border-teal-400/25 hover:bg-white/[0.04]"
                    >
                      <img
                        src={mission.image}
                        alt=""
                        className="h-11 w-12 shrink-0 rounded-lg object-cover"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11.5px] font-semibold text-white">{mission.name}</p>
                        <p className="truncate text-[9.5px] text-slate-500">
                          {mission.category} · {mission.launch}
                        </p>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-teal-300" />
                    </Link>
                  ))}
              </div>
            </div>

            <div>
              <SectionHeading
                eyebrow="For educators"
                title="Bring the archive into the classroom"
                description="Use these concept resources to structure a lesson, club activity or guided reading session."
              />
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {EDUCATORS.map((resource) => {
                  const Icon = resource.icon;
                  return (
                    <div
                      key={resource.title}
                      className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"
                    >
                      <Icon className="h-4 w-4 text-teal-300" />
                      <p className="mt-2.5 text-[12px] font-semibold text-white">{resource.title}</p>
                      <p className="mt-1 text-[10.5px] leading-relaxed text-slate-500">{resource.body}</p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 rounded-2xl border border-amber-400/15 bg-amber-400/[0.04] p-4">
                <p className="flex items-center gap-2 text-[11px] font-semibold text-amber-200">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Sample learning content
                </p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-amber-100/70">
                  Pathways and modules on this page are illustrative interface content. Official educational material
                  should be verified through ISRO/ISSDC channels.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="site-container py-12 sm:py-14">
        <div className="relative overflow-hidden rounded-3xl border border-teal-400/20 bg-gradient-to-br from-teal-500/[0.12] via-navy-900/90 to-navy-950 p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-teal-400/15 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="site-chip-teal">
                <GraduationCap className="h-3 w-3" /> Student concept portal
              </span>
              <h2 className="mt-2.5 font-site text-[24px] font-semibold tracking-tight text-white">
                Track your pathway and applications
              </h2>
              <p className="mt-1.5 max-w-lg text-[12px] leading-relaxed text-slate-400">
                The student dashboard brings learning progress, recommendations and application tracking into one
                frontend-only demo.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link to="/portal/student" className="btn-teal">
                Open dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/register" className="btn-ghost">
                Create demo account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
