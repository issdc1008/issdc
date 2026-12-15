import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ClipboardCheck,
  ExternalLink,
  FileText,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Save,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Breadcrumbs, EmptyState, InlineNotice, StatusPill } from "../components/site/ui";
import { useApiResource } from "../lib/hooks";
import { lmsApi } from "../lib/lmsApi";
import { useSession } from "../lib/useSession";
import { cn } from "../lib/utils";

export function LessonPage() {
  const { slug = "", lessonSlug = "" } = useParams();
  const session = useSession();
  const student = session?.role === "student";
  const {
    data: detail,
    loading,
    error,
    reload,
  } = useApiResource(() => lmsApi.lesson(slug, lessonSlug), [slug, lessonSlug]);
  const { data: course } = useApiResource(() => lmsApi.course(slug), [slug]);
  const {
    data: state,
    loading: stateLoading,
    error: stateError,
    reload: reloadState,
  } = useApiResource(
    () => (student ? lmsApi.state(slug, lessonSlug) : Promise.resolve(null)),
    [session?.id, slug, lessonSlug],
  );

  const [note, setNote] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [busy, setBusy] = useState<"complete" | "bookmark" | "note" | "">("");
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"success" | "error">("success");

  useEffect(() => {
    if (!state) return;
    setNote(state.notes[lessonSlug] ?? "");
  }, [state, lessonSlug]);

  const completed = useMemo(
    () => Boolean(state?.completedLessonIds.includes(lessonSlug)),
    [state, lessonSlug],
  );
  const bookmarked = useMemo(
    () => Boolean(state?.bookmarks.includes(lessonSlug)),
    [state, lessonSlug],
  );

  const showNotice = (message: string, tone: "success" | "error" = "success") => {
    setNotice(message);
    setNoticeTone(tone);
    window.setTimeout(() => setNotice(""), 5000);
  };

  const toggleComplete = async () => {
    if (!student) return;
    setBusy("complete");
    try {
      await lmsApi.setCompleted(slug, lessonSlug, !completed);
      reloadState();
      showNotice(!completed ? "Lesson marked complete." : "Lesson marked as not complete.");
    } catch (requestError) {
      showNotice(
        requestError instanceof Error ? requestError.message : "Progress could not be saved.",
        "error",
      );
    } finally {
      setBusy("");
    }
  };

  const toggleBookmark = async () => {
    if (!student) return;
    setBusy("bookmark");
    try {
      await lmsApi.setBookmark(slug, lessonSlug, !bookmarked);
      reloadState();
      showNotice(!bookmarked ? "Bookmark saved." : "Bookmark removed.");
    } catch (requestError) {
      showNotice(
        requestError instanceof Error ? requestError.message : "Bookmark could not be saved.",
        "error",
      );
    } finally {
      setBusy("");
    }
  };

  const saveNote = async () => {
    if (!student) return;
    setBusy("note");
    try {
      await lmsApi.saveNote(slug, lessonSlug, note);
      reloadState();
      setNoteSaved(true);
      window.setTimeout(() => setNoteSaved(false), 3000);
    } catch (requestError) {
      showNotice(
        requestError instanceof Error ? requestError.message : "Your note could not be saved.",
        "error",
      );
    } finally {
      setBusy("");
    }
  };

  if (loading) {
    return (
      <div className="site-container py-10">
        <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="h-[560px] animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
          <div className="h-96 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="site-container py-14">
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="Lesson could not be loaded"
          description={error || "This lesson may have moved to another module."}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" className="btn-ghost py-2 text-[12px]" onClick={reload}>
                Try again
              </button>
              <Link to={`/gyaan/${slug}`} className="btn-teal py-2 text-[12px]">
                Back to course
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  const lesson = detail.lesson;
  const modules = course?.modules ?? [];
  const completedSet = new Set(state?.completedLessonIds ?? []);
  const nextLesson = detail.next;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-white/[0.07]">
        <div className="pointer-events-none absolute inset-0 site-grid opacity-50" />
        <div className="pointer-events-none absolute -left-28 -top-24 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="site-container relative py-7 sm:py-9">
          <Breadcrumbs
            items={[
              { label: "GYAAN", to: "/gyaan" },
              { label: detail.course.title, to: `/gyaan/${slug}` },
              { label: lesson.title },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="site-chip-teal">
              <BookOpen className="h-3 w-3" /> {lesson.kind}
            </span>
            <span className="site-chip">
              <Clock className="h-3 w-3" /> {lesson.durationMinutes} min
            </span>
            <span className="site-chip">
              Lesson {detail.position} of {detail.totalLessons}
            </span>
            {completed && <StatusPill tone="success">Completed</StatusPill>}
          </div>
          <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-teal-300/80">
            {detail.module.title}
          </p>
          <h1 className="mt-1.5 max-w-4xl text-balance font-site text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-white sm:text-[34px]">
            {lesson.title}
          </h1>
          <p className="mt-2 max-w-3xl text-[12.5px] leading-relaxed text-slate-300/75">{lesson.summary}</p>
        </div>
      </section>

      {notice && (
        <div className="site-container pt-4">
          <InlineNotice tone={noticeTone === "success" ? "teal" : "warning"}>{notice}</InlineNotice>
        </div>
      )}

      <section className="site-container py-7 sm:py-9">
        <div className="grid gap-5 lg:grid-cols-[1.28fr_0.72fr] lg:items-start">
          <article className="min-w-0 space-y-4">
            {lesson.sections.map((section, index) => (
              <div key={section.heading} className="site-panel p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-teal-400/20 bg-teal-400/10 font-mono text-[9px] text-teal-200">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-site text-[19px] font-semibold leading-snug text-white">{section.heading}</h2>
                    <div className="mt-2.5 space-y-2.5">
                      {section.body.map((paragraph) => (
                        <p key={paragraph} className="text-[12.5px] leading-[1.75] text-slate-300/85">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {lesson.keyPoints.length > 0 && (
              <div className="rounded-2xl border border-teal-400/20 bg-teal-500/[0.07] p-5">
                <p className="flex items-center gap-2 font-site text-[15px] font-semibold text-teal-100">
                  <Lightbulb className="h-4 w-4" /> Key points
                </p>
                <ul className="mt-2.5 space-y-1.5">
                  {lesson.keyPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-slate-300/85">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {lesson.resources.length > 0 && (
              <div className="site-panel p-5">
                <p className="flex items-center gap-2 font-site text-[15px] font-semibold text-white">
                  <FileText className="h-4 w-4 text-sci-300" /> Official readings and data
                </p>
                <div className="mt-3 space-y-1.5">
                  {lesson.resources.map((resource) => (
                    <a
                      key={`${resource.label}-${resource.url}`}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-[11px] text-slate-300 transition-colors hover:border-sci-400/25 hover:text-white"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-sci-300" />
                        <span className="truncate">{resource.label}</span>
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-sci-300" />
                    </a>
                  ))}
                </div>
                <p className="mt-2 text-[9px] text-slate-600">
                  ISSDC does not control external ISRO pages; links open in a new tab.
                </p>
              </div>
            )}

            <div className="site-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold text-white">Learner tools</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Your progress and notes are saved to your ISSDC student account.
                  </p>
                </div>
                {completed && <StatusPill tone="success" dot>Lesson complete</StatusPill>}
              </div>

              {student ? (
                <div className="mt-3 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={toggleComplete}
                      disabled={busy === "complete"}
                      className={cn(
                        "py-2 text-[11px]",
                        completed ? "btn-ghost" : "btn-teal",
                      )}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {busy === "complete"
                        ? "Saving…"
                        : completed
                          ? "Mark as not complete"
                          : "Mark lesson complete"}
                    </button>
                    <button
                      type="button"
                      onClick={toggleBookmark}
                      disabled={busy === "bookmark"}
                      className={cn("btn-ghost py-2 text-[11px]", bookmarked && "border-teal-400/30 text-teal-200")}
                    >
                      <Bookmark className={cn("h-3.5 w-3.5", bookmarked && "fill-current")} />
                      {bookmarked ? "Bookmarked" : "Bookmark lesson"}
                    </button>
                  </div>

                  <div>
                    <label htmlFor="lesson-note" className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-300">
                      <FileText className="h-3.5 w-3.5 text-sci-300" /> My notes
                    </label>
                    <textarea
                      id="lesson-note"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      rows={4}
                      maxLength={4000}
                      placeholder="Write a note, a question or something you want to revisit…"
                      className="site-input-dark resize-y"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[9px] text-slate-600">{note.length}/4000 characters</span>
                      <button
                        type="button"
                        onClick={saveNote}
                        disabled={busy === "note"}
                        className="btn-ghost py-1.5 text-[10.5px]"
                      >
                        <Save className="h-3 w-3" /> {busy === "note" ? "Saving…" : noteSaved ? "Saved" : "Save note"}
                      </button>
                    </div>
                  </div>
                  {stateError && <p className="text-[9.5px] text-amber-200/80">{stateError}</p>}
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-sci-400/15 bg-sci-500/[0.06] p-3.5">
                  <p className="text-[10.5px] leading-relaxed text-slate-300">
                    Sign in with a student account to mark lessons complete, save notes and collect a certificate.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Link to="/login?role=student" className="btn-teal py-1.5 text-[10.5px]">
                      Sign in <ArrowRight className="h-3 w-3" />
                    </Link>
                    <Link to="/register?role=student" className="btn-ghost py-1.5 text-[10.5px]">
                      Create account
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              {detail.prev ? (
                <Link
                  to={`/gyaan/${slug}/lessons/${detail.prev.slug}`}
                  className="group flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5 text-left transition-colors hover:border-white/20"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-teal-300" />
                  <span className="min-w-0">
                    <span className="block font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">Previous</span>
                    <span className="block truncate text-[10.5px] text-slate-300">{detail.prev.title}</span>
                  </span>
                </Link>
              ) : (
                <Link to={`/gyaan/${slug}`} className="btn-ghost py-2 text-[10.5px]">
                  <ArrowLeft className="h-3.5 w-3.5" /> Course overview
                </Link>
              )}
              {nextLesson ? (
                <Link
                  to={`/gyaan/${slug}/lessons/${nextLesson.slug}`}
                  className="group flex items-center gap-2 rounded-xl border border-teal-400/20 bg-teal-400/[0.07] px-3.5 py-2.5 text-right transition-colors hover:border-teal-300/35"
                >
                  <span className="min-w-0">
                    <span className="block font-mono text-[8px] uppercase tracking-[0.12em] text-teal-300/70">Next</span>
                    <span className="block truncate text-[10.5px] text-teal-100">{nextLesson.title}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-teal-300" />
                </Link>
              ) : (
                <Link to={`/gyaan/${slug}#assessment`} className="btn-teal py-2 text-[10.5px]">
                  <ClipboardCheck className="h-3.5 w-3.5" /> Course assessment
                </Link>
              )}
            </div>
          </article>

          <aside className="space-y-4 lg:sticky lg:top-4">
            <div className="site-panel p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500">Your course</p>
                  <Link to={`/gyaan/${slug}`} className="mt-1 block font-site text-[14px] font-semibold text-white hover:text-teal-100">
                    {detail.course.title}
                  </Link>
                </div>
                <span className="site-chip-teal shrink-0">{detail.course.level}</span>
              </div>
              {student && state ? (
                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[9px] text-slate-500">
                    <span>
                      {state.completedLessonIds.length}/{detail.totalLessons} lessons
                    </span>
                    <span className="font-mono">{state.progress}%</span>
                  </div>
                  <div className="metric-track">
                    <div className="metric-fill" style={{ width: `${state.progress}%` }} />
                  </div>
                  {state.certificate && (
                    <Link
                      to={`/portal/learning/certificates/${state.certificate.id}`}
                      className="mt-2.5 flex items-center gap-1.5 text-[10px] font-semibold text-teal-200 hover:text-white"
                    >
                      <Award className="h-3.5 w-3.5" /> Certificate earned
                    </Link>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-[9.5px] leading-relaxed text-slate-500">
                  {student && stateLoading ? "Loading your progress…" : "Sign in to track your progress in this course."}
                </p>
              )}
            </div>

            <div className="site-panel p-4">
              <p className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-slate-500">
                <ListChecks className="h-3.5 w-3.5" /> Curriculum
              </p>
              <div className="mt-3 space-y-3">
                {modules.map((module, moduleIndex) => (
                  <div key={module.slug}>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      {moduleIndex + 1}. {module.title}
                    </p>
                    <div className="mt-1 space-y-0.5">
                      {module.lessons.map((item) => {
                        const active = item.slug === lessonSlug;
                        const done = completedSet.has(item.slug);
                        return (
                          <Link
                            key={item.slug}
                            to={`/gyaan/${slug}/lessons/${item.slug}`}
                            className={cn(
                              "flex items-start gap-2 rounded-lg px-2 py-1.5 text-[10px] leading-snug transition-colors",
                              active
                                ? "bg-teal-400/10 text-teal-100"
                                : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200",
                            )}
                          >
                            <span className="mt-0.5 shrink-0">
                              {done ? (
                                <CheckCircle2 className="h-3 w-3 text-teal-300" />
                              ) : (
                                <span
                                  className={cn(
                                    "block h-2.5 w-2.5 rounded-full border",
                                    active ? "border-teal-300/60 bg-teal-400/30" : "border-slate-600",
                                  )}
                                />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">{item.title}</span>
                            <span className="shrink-0 font-mono text-[8px] text-slate-600">{item.durationMinutes}m</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-sci-400/15 bg-sci-500/[0.06] p-4">
              <p className="flex items-center gap-2 text-[10.5px] font-semibold text-sci-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Learn with official sources
              </p>
              <p className="mt-1.5 text-[9.5px] leading-relaxed text-slate-400">
                Follow the linked mission pages and documents to read the primary material behind each lesson.
              </p>
            </div>

            <Link to="/portal/learning" className="btn-ghost w-full py-2 text-[10.5px]">
              <GraduationCap className="h-3.5 w-3.5" /> My learning
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
