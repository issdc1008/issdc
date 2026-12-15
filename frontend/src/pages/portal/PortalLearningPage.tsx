import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  GraduationCap,
  PlayCircle,
  Search,
  Sparkles,
  Timer,
  Trophy,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CourseCard } from "../../components/lms/CourseCard";
import {
  Panel,
  PortalPageHeader,
  ProgressBar,
  StatCard,
} from "../../components/portal/PortalUI";
import { EmptyState, InlineNotice, StatusPill } from "../../components/site/ui";
import type { LmsEnrollment } from "../../data/lms";
import { useApiResource } from "../../lib/hooks";
import { lmsApi } from "../../lib/lmsApi";
import { useSession } from "../../lib/useSession";
import { formatDate } from "../../lib/site";
import { cn } from "../../lib/utils";

const TABS = ["All courses", "In progress", "Completed", "Bookmarks", "Certificates"] as const;
type Tab = (typeof TABS)[number];

function durationLabel(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function CourseRow({ item }: { item: LmsEnrollment }) {
  const next = item.lastLesson;
  const completed = item.status === "Completed";
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3 sm:flex-row sm:items-center">
      <Link to={`/gyaan/${item.course.slug}`} className="shrink-0">
        <img
          src={item.course.image}
          alt=""
          className="h-24 w-full rounded-xl object-cover sm:h-16 sm:w-24"
          loading="lazy"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/gyaan/${item.course.slug}`}
            className="text-[12px] font-semibold text-white hover:text-teal-100"
          >
            {item.course.title}
          </Link>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-slate-400">
            {item.course.level}
          </span>
          {completed && <StatusPill tone="success">Completed</StatusPill>}
        </div>
        <p className="mt-0.5 text-[9.5px] text-slate-500">
          {item.course.category} · {item.course.duration} · {item.completedLessons}/{item.totalLessons} lessons
        </p>
        <div className="mt-2 flex items-center gap-2">
          <div className="metric-track flex-1">
            <div className="metric-fill" style={{ width: `${item.progress}%` }} />
          </div>
          <span className="font-mono text-[8.5px] text-slate-500">{item.progress}%</span>
        </div>
        {next && !completed && (
          <p className="mt-1.5 flex items-center gap-1 text-[9px] text-slate-500">
            <PlayCircle className="h-3 w-3 text-teal-300" /> Next: {next.title}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
        {completed && item.certificate ? (
          <Link
            to={`/portal/learning/certificates/${item.certificate.id}`}
            className="btn-teal py-1.5 text-[10px]"
          >
            <Award className="h-3 w-3" /> Certificate
          </Link>
        ) : (
          <Link
            to={
              next
                ? `/gyaan/${item.course.slug}/lessons/${next.slug}`
                : `/gyaan/${item.course.slug}`
            }
            className="btn-teal py-1.5 text-[10px]"
          >
            {item.progress > 0 ? "Continue" : "Start"} <ArrowRight className="h-3 w-3" />
          </Link>
        )}
        <Link
          to={`/gyaan/${item.course.slug}`}
          className="rounded-lg border border-white/10 px-2 py-1.5 text-center text-[9.5px] text-slate-400 hover:border-white/20 hover:text-white"
        >
          Course page
        </Link>
      </div>
    </div>
  );
}

export function PortalLearningPage() {
  const session = useSession();
  const [tab, setTab] = useState<Tab>("All courses");
  const { data: dashboard, loading, error, reload } = useApiResource(
    () => lmsApi.dashboard(),
    [session?.id],
  );

  const enrollments = dashboard?.enrollments ?? [];
  const completed = useMemo(
    () => enrollments.filter((item) => item.status === "Completed"),
    [enrollments],
  );
  const inProgress = useMemo(
    () => enrollments.filter((item) => item.status !== "Completed"),
    [enrollments],
  );

  const visibleCourses =
    tab === "Completed" ? completed : tab === "In progress" ? inProgress : enrollments;

  return (
    <div>
      <PortalPageHeader
        eyebrow="GYAAN · My learning"
        title={
          <>
            Your learning,
            <span className="block text-teal-300">all in one place.</span>
          </>
        }
        description="Continue a course, revisit a bookmark, review notes and collect your certificates. Every change is saved to your student account."
        actions={
          <>
            <Link to="/gyaan" className="btn-teal py-2 text-[11.5px]">
              <Search className="h-3.5 w-3.5" /> Browse courses
            </Link>
            <Link to="/portal/student" className="btn-ghost py-2 text-[11.5px]">
              Student dashboard
            </Link>
          </>
        }
        aside={
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-center">
            <p className="flex items-center justify-center gap-1.5 font-site text-[20px] font-semibold text-white">
              <Flame className="h-4 w-4 text-saffron-300" /> {dashboard?.stats.streak ?? 0}
            </p>
            <p className="font-mono text-[8px] uppercase tracking-[0.13em] text-slate-500">Day streak</p>
          </div>
        }
      />

      {error && (
        <InlineNotice tone="warning" className="mb-4">
          {error}{" "}
          <button type="button" onClick={reload} className="underline underline-offset-2">
            Try again
          </button>
        </InlineNotice>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<GraduationCap className="h-4 w-4" />}
          label="Enrolled courses"
          value={String(dashboard?.stats.enrolled ?? 0)}
          delta={`${inProgress.length} in progress`}
          tone="blue"
        />
        <StatCard
          icon={<BookOpen className="h-4 w-4" />}
          label="Lessons completed"
          value={String(dashboard?.stats.lessonsCompleted ?? 0)}
          delta={`${dashboard?.stats.minutesLearned ?? 0} minutes`}
          tone="teal"
        />
        <StatCard
          icon={<Timer className="h-4 w-4" />}
          label="Learning time"
          value={durationLabel(dashboard?.stats.minutesLearned ?? 0)}
          delta="Across all courses"
          tone="teal"
        />
        <StatCard
          icon={<Trophy className="h-4 w-4" />}
          label="Certificates"
          value={String(dashboard?.stats.certificates ?? 0)}
          delta={`${completed.length} courses completed`}
          tone="saffron"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <Panel
            title="Continue learning"
            description="Your most recently accessed courses"
            action={
              <Link to="/gyaan" className="text-[10px] font-semibold text-sci-300 hover:text-white">
                Add a course
              </Link>
            }
          >
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div key={index} className="h-24 animate-pulse rounded-2xl bg-white/[0.03]" />
                ))}
              </div>
            ) : dashboard && dashboard.continueLearning.length > 0 ? (
              <div className="space-y-2.5">
                {dashboard.continueLearning.map((item) => (
                  <CourseRow key={item.course.slug} item={item} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<BookOpen className="h-5 w-5" />}
                title={enrollments.length ? "All caught up" : "No active courses yet"}
                description={
                  enrollments.length
                    ? "You have completed every course you enrolled in. Browse the catalogue for a new topic."
                    : "Choose a course from the GYAAN catalogue and start your first lesson."
                }
                action={
                  <Link to="/gyaan" className="btn-teal py-2 text-[11px]">
                    Explore courses <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                }
              />
            )}
          </Panel>

          <Panel
            title="My courses"
            description="Every enrolment, bookmark and certificate"
            action={
              <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-600">
                {enrollments.length} enrolled
              </span>
            }
          >
            <div className="flex flex-wrap gap-1.5">
              {TABS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[10px] transition-colors",
                    tab === item
                      ? "border-teal-400/30 bg-teal-400/10 text-teal-200"
                      : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-white",
                  )}
                >
                  {item}
                  {item === "Completed" && completed.length > 0 && (
                    <span className="ml-1 font-mono text-[8px] text-slate-500">{completed.length}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="mt-3">
              {loading ? (
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="h-24 animate-pulse rounded-2xl bg-white/[0.03]" />
                  ))}
                </div>
              ) : tab === "Bookmarks" ? (
                dashboard && dashboard.bookmarks.length > 0 ? (
                  <div className="space-y-2">
                    {dashboard.bookmarks.map((bookmark) => (
                      <Link
                        key={`${bookmark.courseSlug}-${bookmark.lessonSlug}`}
                        to={`/gyaan/${bookmark.courseSlug}/lessons/${bookmark.lessonSlug}`}
                        className="group flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 transition-colors hover:border-teal-400/25 hover:bg-white/[0.04]"
                      >
                        <Bookmark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-semibold text-slate-200 group-hover:text-white">
                            {bookmark.lessonTitle}
                          </p>
                          <p className="truncate text-[9px] text-slate-500">{bookmark.courseTitle}</p>
                          {bookmark.note && (
                            <p className="mt-1 line-clamp-2 text-[9.5px] italic leading-relaxed text-slate-500">
                              “{bookmark.note}”
                            </p>
                          )}
                        </div>
                        <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-teal-300" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={<Bookmark className="h-5 w-5" />}
                    title="No bookmarks yet"
                    description="Use the bookmark button in any lesson to keep it here."
                  />
                )
              ) : tab === "Certificates" ? (
                dashboard && dashboard.certificates.length > 0 ? (
                  <div className="space-y-2">
                    {dashboard.certificates.map((certificate) => (
                      <Link
                        key={certificate.id}
                        to={`/portal/learning/certificates/${certificate.id}`}
                        className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 transition-colors hover:border-saffron-400/25 hover:bg-white/[0.04]"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-saffron-400/25 bg-saffron-400/10 text-saffron-300">
                          <Award className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11.5px] font-semibold text-white">{certificate.courseTitle}</p>
                          <p className="text-[9px] text-slate-500">
                            {certificate.code} · issued {formatDate(certificate.issuedAt)}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-600 group-hover:text-saffron-300" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={<Award className="h-5 w-5" />}
                    title="No certificates yet"
                    description="Complete all lessons and pass a course assessment to earn your first certificate."
                    action={
                      <Link to="/gyaan" className="btn-teal py-2 text-[11px]">
                        Find a course
                      </Link>
                    }
                  />
                )
              ) : visibleCourses.length > 0 ? (
                <div className="space-y-2.5">
                  {visibleCourses.map((item) => (
                    <CourseRow key={item.course.slug} item={item} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Search className="h-5 w-5" />}
                  title={tab === "Completed" ? "No completed courses yet" : "Nothing in this view"}
                  description={
                    tab === "Completed"
                      ? "Finish all lessons and pass the assessment to complete a course."
                      : "Enrol in a course to see it here."
                  }
                  action={
                    <Link to="/gyaan" className="btn-teal py-2 text-[11px]">
                      Browse catalogue
                    </Link>
                  }
                />
              )}
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="This week" description="Lessons completed over the last seven days">
            {dashboard ? (
              <div>
                <div className="flex h-24 items-end gap-1.5">
                  {dashboard.weekly.map((day) => {
                    const max = Math.max(1, ...dashboard.weekly.map((entry) => entry.count));
                    return (
                      <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                        <div className="flex h-20 w-full items-end rounded-md bg-white/[0.03]">
                          <div
                            className="w-full rounded-md bg-gradient-to-t from-sci-500 to-teal-400"
                            style={{ height: `${Math.max(day.count ? 12 : 3, (day.count / max) * 100)}%` }}
                            title={`${day.count} lesson${day.count === 1 ? "" : "s"}`}
                          />
                        </div>
                        <span className="font-mono text-[8px] uppercase text-slate-600">{day.label}</span>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-500">
                  <CalendarDays className="h-3 w-3 text-sci-300" /> Keep a short daily habit going.
                </p>
              </div>
            ) : (
              <div className="h-28 animate-pulse rounded-xl bg-white/[0.03]" />
            )}
          </Panel>

          <Panel
            title="Recent activity"
            description="Your latest completed lessons"
          >
            {dashboard?.recentActivity.length ? (
              <div className="space-y-1.5">
                {dashboard.recentActivity.slice(0, 4).map((activity) => (
                  <Link
                    key={`${activity.courseSlug}-${activity.lessonSlug}-${activity.completedAt}`}
                    to={`/gyaan/${activity.courseSlug}/lessons/${activity.lessonSlug}`}
                    className="flex items-start gap-2 rounded-lg p-1.5 hover:bg-white/[0.04]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                    <div className="min-w-0">
                      <p className="truncate text-[10.5px] text-slate-300">{activity.lessonTitle}</p>
                      <p className="truncate text-[8.5px] text-slate-600">
                        {activity.courseTitle} · {formatDate(activity.completedAt)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="py-3 text-center text-[10px] text-slate-500">Complete a lesson to start your activity.</p>
            )}
          </Panel>

          <Panel
            title="Recommended next"
            description="Courses you have not started"
            action={
              <Link to="/gyaan" className="text-[10px] font-semibold text-sci-300 hover:text-white">
                See all
              </Link>
            }
          >
            {dashboard?.recommended.length ? (
              <div className="grid gap-2">
                {dashboard.recommended.map((course) => (
                  <CourseCard
                    key={course.slug}
                    compact
                    course={{
                      ...course,
                      instructor: "ISSDC Learning Team",
                    }}
                  />
                ))}
              </div>
            ) : (
              <p className="py-3 text-center text-[10px] text-slate-500">You have enrolled in every course.</p>
            )}
          </Panel>

          <div className="rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-teal-300" /> A note on certificates
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
              Certificates are issued by this learning portal when the full curriculum is complete and the assessment
              pass mark is reached.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[10px] text-slate-500">
        <Clock className="h-3.5 w-3.5 text-sci-300" />
        Progress is stored on the server and follows your account across devices.
        <Link to="/gyaan" className="ml-auto flex items-center gap-1 text-sci-300 hover:text-white">
          Explore the catalogue <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
