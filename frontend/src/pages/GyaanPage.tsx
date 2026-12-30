import {
  ArrowRight,
  Award,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GraduationCap,
  Layers,
  PlayCircle,
  Search,
  Sparkles,
  Timer,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CourseCard } from "../components/lms/CourseCard";
import { EmptyState, InlineNotice, PageHero, Reveal, SectionHeading, SegmentedTabs } from "../components/site/ui";
import type { LmsCourseSummary, LmsEnrollment, LmsLevel } from "../data/lms";
import { useApiResource } from "../lib/hooks";
import { lmsApi } from "../lib/lmsApi";
import { useSession } from "../lib/useSession";
import { cn } from "../lib/utils";

const LEVELS = ["All levels", "Foundation", "Intermediate", "Advanced"] as const;
const SORTS = ["Recommended", "Shortest", "A–Z"] as const;

const STEPS = [
  {
    icon: GraduationCap,
    title: "Enrol for free",
    body: "Create a student account and join any course. Your learning workspace is ready immediately.",
  },
  {
    icon: PlayCircle,
    title: "Learn at your pace",
    body: "Read structured lessons, save notes, bookmark resources and continue exactly where you stopped.",
  },
  {
    icon: Award,
    title: "Earn a certificate",
    body: "Complete the lessons, pass the end-of-course assessment and download your ISSDC learning certificate.",
  },
];

function hoursLabel(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours ? `${hours}h ${rest ? `${rest}m` : ""}`.trim() : `${rest}m`;
}

export function GyaanPage() {
  const session = useSession();
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("All levels");
  const [category, setCategory] = useState("All categories");
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Recommended");
  const [query, setQuery] = useState("");

  const { data: courses, loading, error, reload } = useApiResource(() => lmsApi.courses(), []);
  const { data: dashboard } = useApiResource(
    () => (session?.role === "student" ? lmsApi.dashboard() : Promise.resolve(null)),
    [session?.id],
  );

  const catalog = courses ?? [];
  const categories = useMemo(
    () => ["All categories", ...Array.from(new Set(catalog.map((course) => course.category))).sort()],
    [catalog],
  );

  const enrollmentByCourse = useMemo(() => {
    const map = new Map<string, LmsEnrollment>();
    dashboard?.continueLearning.forEach((item) => map.set(item.course.slug, item));
    return map;
  }, [dashboard]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const rows = catalog.filter((course) => {
      const matchesLevel = level === "All levels" || course.level === level;
      const matchesCategory = category === "All categories" || course.category === category;
      const matchesQuery =
        !term ||
        [course.title, course.subtitle, course.description, course.category, course.instructor]
          .join(" ")
          .toLowerCase()
          .includes(term);
      return matchesLevel && matchesCategory && matchesQuery;
    });
    return rows.sort((a, b) => {
      if (sort === "Shortest") return a.minutes - b.minutes;
      if (sort === "A–Z") return a.title.localeCompare(b.title);
      return 0;
    });
  }, [catalog, level, category, query, sort]);

  const totalMinutes = catalog.reduce((total, course) => total + course.minutes, 0);
  const totalLessons = catalog.reduce((total, course) => total + course.lessonCount, 0);
  const enrolledCount = dashboard?.stats.enrolled ?? 0;
  const completedCount = dashboard?.stats.completed ?? 0;

  return (
    <div>
      <PageHero
        eyebrow="GYAAN · Learning portal"
        title={
          <>
            Learn the mission.
            <span className="block text-teal-300">Then use the data.</span>
          </>
        }
        description={
          <p>
            GYAAN is ISSDC's self-paced learning space for students and educators. Follow guided courses from the
            science question to the instrument, the data product and the official archive.
          </p>
        }
        crumbs={[{ label: "GYAAN" }]}
        actions={
          <>
            {session?.role === "student" ? (
              <Link to="/portal/learning" className="btn-teal">
                <GraduationCap className="h-4 w-4" /> My learning
              </Link>
            ) : (
              <Link to="/register?role=student" className="btn-teal">
                <GraduationCap className="h-4 w-4" /> Start learning free
              </Link>
            )}
            <a href="#course-catalogue" className="btn-ghost">
              Explore courses <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </>
        }
        aside={
          <div className="site-panel p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="site-chip-teal">
                <Sparkles className="h-3 w-3" /> Learning portal
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                {catalog.length} courses
              </span>
            </div>
            {session?.role === "student" && dashboard ? (
              <>
                <p className="mt-3 font-site text-[17px] font-semibold text-white">
                  Welcome back, {session.name.split(" ")[0]}.
                </p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">
                  {enrolledCount
                    ? `You are enrolled in ${enrolledCount} course${enrolledCount === 1 ? "" : "s"} and have completed ${completedCount}.`
                    : "Choose a course below to start your first guided pathway."}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    { value: String(enrolledCount), label: "Enrolled" },
                    { value: String(dashboard.stats.lessonsCompleted), label: "Lessons" },
                    { value: String(dashboard.stats.certificates), label: "Certificates" },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5 text-center">
                      <p className="font-site text-[16px] font-semibold text-white">{stat.value}</p>
                      <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="mt-3 font-site text-[17px] font-semibold text-white">A guided way into space science</p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-400">
                  Short lessons, official readings, saved progress and a certificate when you finish a course.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    { value: String(catalog.length), label: "Courses" },
                    { value: String(totalLessons), label: "Lessons" },
                    { value: hoursLabel(totalMinutes), label: "Learning" },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5 text-center">
                      <p className="font-site text-[16px] font-semibold text-white">{stat.value}</p>
                      <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        }
      />

      {dashboard && dashboard.continueLearning.length > 0 && (
        <section className="border-b border-white/[0.06] bg-white/[0.015]">
          <div className="site-container py-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="site-eyebrow">Continue where you stopped</p>
                <h2 className="mt-1 font-site text-[20px] font-semibold text-white">Your active courses</h2>
              </div>
              <Link to="/portal/learning" className="site-link-arrow text-[11px]">
                Open my learning <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {dashboard.continueLearning.map((item) => (
                <Link
                  key={item.course.slug}
                  to={
                    item.lastLesson
                      ? `/gyaan/${item.course.slug}/lessons/${item.lastLesson.slug}`
                      : `/gyaan/${item.course.slug}`
                  }
                  className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-3 transition-colors hover:border-teal-400/25 hover:bg-white/[0.04]"
                >
                  <img src={item.course.image} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-semibold text-white group-hover:text-teal-100">
                      {item.course.title}
                    </p>
                    <p className="mt-0.5 truncate text-[9.5px] text-slate-500">
                      {item.lastLesson?.title ?? `${item.totalLessons} lessons`}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="metric-track flex-1">
                        <div className="metric-fill" style={{ width: `${item.progress}%` }} />
                      </div>
                      <span className="font-mono text-[8.5px] text-slate-500">{item.progress}%</span>
                    </div>
                  </div>
                  <PlayCircle className="h-4 w-4 shrink-0 text-teal-300" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="course-catalogue" className="site-container scroll-mt-24 py-10 sm:py-12">
        <SectionHeading
          eyebrow="Course catalogue"
          title="Choose a course and follow it through"
          description="Every course combines mission context, instruments, official readings and a short end-of-course assessment."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <SegmentedTabs options={LEVELS} value={level} onChange={setLevel} />
            </div>
          }
        />

        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search courses, topics or instruments…"
              className="site-input-dark pl-9 pr-9"
              aria-label="Search GYAAN courses"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-slate-500 hover:bg-white/10 hover:text-white"
                aria-label="Clear course search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[10px] transition-colors",
                  category === item
                    ? "border-teal-400/30 bg-teal-400/10 text-teal-200"
                    : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white",
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="flex shrink-0 items-center gap-2 text-[10px] text-slate-500">
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as (typeof SORTS)[number])}
              className="rounded-lg border border-white/10 bg-navy-950 px-2 py-1.5 text-[10.5px] text-slate-200 focus:border-teal-400/40 focus:outline-none"
            >
              {SORTS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <InlineNotice tone="warning" className="mt-4">
            {error}{" "}
            <button type="button" onClick={reload} className="underline underline-offset-2">
              Try again
            </button>
          </InlineNotice>
        )}

        {loading ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-[350px] animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="No courses match these filters"
              description="Try another level, category or a shorter search term."
              action={
                <button
                  type="button"
                  className="btn-ghost py-2 text-[12px]"
                  onClick={() => {
                    setLevel("All levels");
                    setCategory("All categories");
                    setQuery("");
                  }}
                >
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <>
            <div className="mt-3 flex items-center justify-between text-[10.5px] text-slate-500">
              <p>
                Showing <span className="font-semibold text-slate-300">{filtered.length}</span> of {catalog.length}{" "}
                courses
              </p>
              <p className="hidden items-center gap-1 sm:flex">
                <Users className="h-3 w-3" /> {totalLessons} lessons across the catalogue
              </p>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((course, index) => {
                const enrollment = enrollmentByCourse.get(course.slug);
                return (
                  <Reveal key={course.slug} delay={Math.min(index * 0.04, 0.2)} className="h-full">
                    <CourseCard
                      course={course}
                      enrolled={Boolean(enrollment)}
                      progress={enrollment?.progress}
                    />
                  </Reveal>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section className="border-y border-white/[0.06] bg-[#030a13]/50">
        <div className="site-container py-12 sm:py-14">
          <SectionHeading
            eyebrow="How GYAAN works"
            title="A learning workspace built around the archive"
            description="No installation and no separate LMS account. Your ISSDC student account keeps everything together."
          />
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="relative rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                  <span className="absolute right-4 top-4 font-mono text-[10px] text-slate-700">
                    0{index + 1}
                  </span>
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-teal-400/20 bg-teal-400/10 text-teal-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-3 font-site text-[15px] font-semibold text-white">{step.title}</p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">{step.body}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              { icon: Bookmark, title: "Notes & bookmarks", body: "Save a thought against any lesson and return to it from My learning." },
              { icon: ClipboardCheck, title: "Knowledge checks", body: "Each course ends with a short assessment and clear explanations." },
              { icon: Timer, title: "Progress that persists", body: "Lesson completion, scores and certificates are stored on your account." },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-sci-300" />
                  <div>
                    <p className="text-[11px] font-semibold text-slate-200">{feature.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{feature.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="site-container py-12 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="For educators"
              title="Bring the archive into the classroom"
              description="Use the courses as ready-made sequences for a lesson, club activity or guided reading session. Every lesson links back to official ISSDC mission pages and documents."
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/documents" className="btn-ghost py-2 text-[11.5px]">
                <BookOpen className="h-3.5 w-3.5" /> Document archive
              </Link>
              <Link to="/missions" className="btn-ghost py-2 text-[11.5px]">
                <Layers className="h-3.5 w-3.5" /> Mission pages
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-5">
            <p className="flex items-center gap-2 text-[11.5px] font-semibold text-teal-200">
              <CheckCircle2 className="h-3.5 w-3.5" /> Official material, clearly attributed
            </p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-400">
              Lessons are written for learners, while the readings and data links point to ISRO/ISSDC sources. Verify
              current scientific and educational material through official channels.
            </p>
            <p className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-500">
              <Clock className="h-3 w-3" /> Self-paced · learn on any device
            </p>
          </div>
        </div>

        {session?.role !== "student" && (
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-site text-[18px] font-semibold text-white">Create a free student account</p>
              <p className="mt-1 text-[11px] text-slate-400">
                Enrol in courses, keep your place, save notes and collect certificates.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/register?role=student" className="btn-teal py-2 text-[11.5px]">
                Create account <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/login?role=student" className="btn-ghost py-2 text-[11.5px]">
                Sign in
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
