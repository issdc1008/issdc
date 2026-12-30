import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  ExternalLink,
  GraduationCap,
  Layers,
  ListChecks,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AssessmentPanel } from "../components/lms/AssessmentPanel";
import { LevelPill } from "../components/lms/CourseCard";
import { Breadcrumbs, EmptyState, InlineNotice, SectionHeading, StatusPill } from "../components/site/ui";
import type { LmsCourseDetail, LmsCourseState, LmsLessonMeta } from "../data/lms";
import { useApiResource } from "../lib/hooks";
import { lmsApi } from "../lib/lmsApi";
import { useSession } from "../lib/useSession";
import { cn } from "../lib/utils";

function lessonHref(course: LmsCourseDetail, lesson: LmsLessonMeta) {
  return `/gyaan/${course.slug}/lessons/${lesson.slug}`;
}

export function CourseDetailPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const session = useSession();
  const student = session?.role === "student";
  const { data: course, loading, error, reload } = useApiResource(() => lmsApi.course(slug), [slug]);
  const {
    data: state,
    loading: stateLoading,
    error: stateError,
    reload: reloadState,
  } = useApiResource(
    () => (student ? lmsApi.state(slug) : Promise.resolve(null)),
    [session?.id, slug],
  );
  const [enrolling, setEnrolling] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"success" | "error">("success");

  const lessons = useMemo(
    () => course?.modules.flatMap((module) => module.lessons) ?? [],
    [course],
  );
  const completed = new Set(state?.completedLessonIds ?? []);
  const nextLesson =
    lessons.find((lesson) => !completed.has(lesson.slug)) ?? lessons[0] ?? null;
  const lastLesson = state?.enrollment?.lastLesson;
  const resumeLesson =
    (lastLesson && lessons.find((lesson) => lesson.slug === lastLesson.slug)) ?? nextLesson;

  const showNotice = (message: string, tone: "success" | "error" = "success") => {
    setNotice(message);
    setNoticeTone(tone);
    window.setTimeout(() => setNotice(""), 6000);
  };

  const enroll = async () => {
    if (!student) return;
    setEnrolling(true);
    try {
      await lmsApi.enroll(slug);
      reloadState();
      showNotice("You are enrolled. Start with the first lesson whenever you are ready.");
    } catch (requestError) {
      showNotice(
        requestError instanceof Error ? requestError.message : "Enrolment could not be completed.",
        "error",
      );
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="site-container py-10">
        <div className="h-56 animate-pulse rounded-3xl border border-white/[0.08] bg-white/[0.03]" />
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="h-96 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
          <div className="h-72 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="site-container py-14">
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="Course could not be loaded"
          description={error || "The course may have moved or is no longer available."}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" className="btn-ghost py-2 text-[12px]" onClick={reload}>
                Try again
              </button>
              <Link to="/gyaan" className="btn-teal py-2 text-[12px]">
                Back to GYAAN
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const progress = state?.progress ?? 0;
  const enrolled = Boolean(state?.enrolled);
  const certificate = state?.certificate ?? null;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.07]">
        <div className="pointer-events-none absolute inset-0">
          <img src={course.image} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#030a13] via-[#030a13]/92 to-[#030a13]/60" />
          <div className="absolute inset-0 site-grid opacity-50" />
        </div>
        <div className="site-container relative py-9 sm:py-12">
          <Breadcrumbs items={[{ label: "GYAAN", to: "/gyaan" }, { label: course.title }]} />
          <div className="grid gap-7 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <LevelPill level={course.level} accent={course.accent} />
                <span className="site-chip">{course.category}</span>
                {course.featured && (
                  <span className="site-chip-teal">
                    <Sparkles className="h-3 w-3" /> Featured course
                  </span>
                )}
              </div>
              <h1 className="mt-3 max-w-3xl text-balance font-site text-[30px] font-semibold leading-[1.1] tracking-[-0.025em] text-white sm:text-[40px]">
                {course.title}
              </h1>
              <p className="mt-2 max-w-2xl font-site text-[15px] leading-relaxed text-teal-100/80">
                {course.subtitle}
              </p>
              <p className="mt-3 max-w-2xl text-[12px] leading-relaxed text-slate-300/75">
                {course.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10.5px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-teal-300" /> {course.moduleCount} modules
                </span>
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-teal-300" /> {course.lessonCount} lessons
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-teal-300" /> {course.duration}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-teal-300" /> {course.learners} enrolled
                </span>
                <span className="flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-teal-300" /> {course.instructor}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {enrolled ? (
                  <Link
                    to={resumeLesson ? lessonHref(course, resumeLesson) : "#curriculum"}
                    className="btn-teal"
                  >
                    <PlayCircle className="h-4 w-4" /> {progress > 0 ? "Continue course" : "Start course"}
                  </Link>
                ) : student ? (
                  <button type="button" className="btn-teal" onClick={enroll} disabled={enrolling}>
                    <GraduationCap className="h-4 w-4" />
                    {enrolling ? "Enrolling…" : "Enrol for free"}
                  </button>
                ) : (
                  <Link to="/register?role=student" className="btn-teal">
                    <GraduationCap className="h-4 w-4" /> Join with a student account
                  </Link>
                )}
                <a href="#curriculum" className="btn-ghost">
                  <ListChecks className="h-3.5 w-3.5" /> View curriculum
                </a>
              </div>
            </div>

            <div className="site-panel p-4 sm:p-5">
              {student ? (
                stateLoading ? (
                  <div className="h-40 animate-pulse rounded-xl bg-white/[0.04]" />
                ) : enrolled ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <p className="site-eyebrow">Your progress</p>
                      {certificate ? (
                        <StatusPill tone="success">Completed</StatusPill>
                      ) : (
                        <span className="font-mono text-[10px] text-slate-500">{progress}%</span>
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <span className="grid h-14 w-14 place-items-center rounded-full border border-teal-400/20 bg-teal-400/10 font-site text-[16px] font-semibold text-teal-200">
                        {progress}%
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-white">
                          {state?.completedLessonIds.length ?? 0} of {course.lessonCount} lessons
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {state?.bestScore != null
                            ? `Assessment best: ${state.bestScore}%`
                            : "Assessment not attempted yet"}
                        </p>
                      </div>
                    </div>
                    <div className="metric-track mt-3">
                      <div className="metric-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="mt-4 space-y-2">
                      <Link
                        to={resumeLesson ? lessonHref(course, resumeLesson) : "#curriculum"}
                        className="btn-teal w-full py-2 text-[11.5px]"
                      >
                        {progress === 100 ? "Review last lesson" : "Resume learning"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <a href="#assessment" className="btn-ghost w-full py-2 text-[11.5px]">
                        <ClipboardCheck className="h-3.5 w-3.5" /> Course assessment
                      </a>
                      {certificate && (
                        <Link
                          to={`/portal/learning/certificates/${certificate.id}`}
                          className="btn-ghost w-full py-2 text-[11.5px]"
                        >
                          <Award className="h-3.5 w-3.5" /> View certificate
                        </Link>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="site-eyebrow">Free enrolment</p>
                    <p className="mt-2 font-site text-[18px] font-semibold text-white">Join this course</p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
                      Save your progress, take notes, bookmark lessons and earn a certificate when you finish.
                    </p>
                    <button type="button" className="btn-teal mt-3 w-full py-2 text-[11.5px]" onClick={enroll} disabled={enrolling}>
                      <GraduationCap className="h-3.5 w-3.5" />
                      {enrolling ? "Enrolling…" : "Enrol for free"}
                    </button>
                    <p className="mt-2 flex items-center gap-1.5 text-[9px] text-slate-600">
                      <ShieldCheck className="h-3 w-3" /> No payment required
                    </p>
                  </>
                )
              ) : (
                <>
                  <p className="site-eyebrow">Open course</p>
                  <p className="mt-2 font-site text-[18px] font-semibold text-white">Learn with a student account</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
                    Lessons are readable as a guest. Sign in to enrol, track progress and earn a certificate.
                  </p>
                  <div className="mt-3 grid gap-2">
                    <Link to="/login?role=student" className="btn-teal py-2 text-[11.5px]">
                      Sign in as student
                    </Link>
                    <Link to="/register?role=student" className="btn-ghost py-2 text-[11.5px]">
                      Create a free account
                    </Link>
                  </div>
                  <Link to={nextLesson ? lessonHref(course, nextLesson) : "#curriculum"} className="site-link-arrow mt-3 text-[10.5px]">
                    Preview the first lesson <ArrowRight className="h-3 w-3" />
                  </Link>
                </>
              )}
              {stateError && (
                <p className="mt-2 text-[9.5px] leading-relaxed text-amber-200/80">{stateError}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {notice && (
        <div className="site-container pt-4">
          <InlineNotice tone={noticeTone === "success" ? "teal" : "warning"}>{notice}</InlineNotice>
        </div>
      )}

      <section className="site-container py-8 sm:py-10">
        <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-5">
            <div className="site-panel p-5">
              <SectionHeading eyebrow="About this course" title="What you will learn" />
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {course.outcomes.map((outcome) => (
                  <div key={outcome} className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                    <p className="text-[10.5px] leading-relaxed text-slate-300">{outcome}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
                <p className="flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-200">
                  <Target className="h-3.5 w-3.5 text-sci-300" /> Before you start
                </p>
                <ul className="mt-1.5 space-y-1">
                  {course.prerequisites.map((item) => (
                    <li key={item} className="flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-500">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-sci-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div id="curriculum" className="site-panel scroll-mt-24 p-5">
              <SectionHeading
                eyebrow="Curriculum"
                title={`${course.moduleCount} modules · ${course.lessonCount} lessons`}
                description={`${course.duration} of guided reading and archive exploration.`}
                action={
                  enrolled ? (
                    <StatusPill tone="teal">
                      {state?.completedLessonIds.length ?? 0}/{course.lessonCount} complete
                    </StatusPill>
                  ) : undefined
                }
              />
              <div className="mt-4 space-y-3">
                {course.modules.map((module, moduleIndex) => (
                  <div key={module.slug} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
                    <div className="flex items-start gap-3 border-b border-white/[0.06] p-3.5">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-[9px] text-slate-400">
                        {String(moduleIndex + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-white">{module.title}</p>
                        <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{module.summary}</p>
                      </div>
                      <span className="ml-auto shrink-0 font-mono text-[8.5px] text-slate-600">
                        {module.lessonCount} lessons
                      </span>
                    </div>
                    <div className="divide-y divide-white/[0.05]">
                      {module.lessons.map((lesson) => {
                        const done = completed.has(lesson.slug);
                        return (
                          <Link
                            key={lesson.slug}
                            to={lessonHref(course, lesson)}
                            className="group flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-white/[0.035]"
                          >
                            <span
                              className={cn(
                                "grid h-6 w-6 shrink-0 place-items-center rounded-full border",
                                done
                                  ? "border-teal-400/30 bg-teal-400/15 text-teal-200"
                                  : "border-white/10 bg-white/[0.03] text-slate-500",
                              )}
                            >
                              {done ? <CheckCircle2 className="h-3 w-3" /> : <PlayCircle className="h-3 w-3" />}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] font-medium text-slate-200 group-hover:text-white">
                                {lesson.title}
                              </p>
                              <p className="truncate text-[9px] text-slate-600">
                                {lesson.kind} · {lesson.durationMinutes} min
                              </p>
                            </div>
                            {done && <span className="text-[8.5px] uppercase tracking-wider text-teal-300/80">Done</span>}
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-teal-300" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div id="assessment" className="scroll-mt-24">
              <AssessmentPanel
                course={course}
                state={state ?? null}
                signedIn={student}
                onResult={reloadState}
                onSignIn={() => navigate("/login?role=student")}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="site-panel p-4">
              <p className="site-eyebrow">Course includes</p>
              <div className="mt-3 space-y-2.5">
                {[
                  { icon: BookOpen, label: `${course.lessonCount} reading lessons` },
                  { icon: Layers, label: `${course.moduleCount} guided modules` },
                  { icon: ClipboardCheck, label: `${course.assessment.length}-question assessment` },
                  { icon: Bookmark, label: "Notes and bookmarks" },
                  { icon: Award, label: "Certificate on completion" },
                  { icon: Clock, label: `${course.duration} self-paced` },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <p key={item.label} className="flex items-center gap-2 text-[10.5px] text-slate-400">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-teal-300" /> {item.label}
                    </p>
                  );
                })}
              </div>
            </div>

            {course.missions.length > 0 && (
              <div className="site-panel p-4">
                <p className="site-eyebrow">Related missions</p>
                <div className="mt-3 space-y-1.5">
                  {course.missions.map((mission) => (
                    <Link
                      key={mission.slug}
                      to={`/missions/${mission.slug}`}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-[10.5px] text-slate-300 transition-colors hover:border-teal-400/25 hover:text-white"
                    >
                      <span className="truncate">{mission.name}</span>
                      <ArrowRight className="h-3 w-3 shrink-0 text-slate-600 group-hover:text-teal-300" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-sci-400/15 bg-sci-500/[0.06] p-4">
              <p className="flex items-center gap-2 text-[11px] font-semibold text-sci-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Source-based learning
              </p>
              <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">
                Lesson readings link to official ISSDC/ISRO mission pages and documents. Data access follows the
                archive's normal request process.
              </p>
            </div>

            <Link to="/gyaan" className="btn-ghost w-full py-2 text-[11px]">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to all courses
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
