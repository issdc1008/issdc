import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  PlayCircle,
  Search,
  Sparkles,
  Timer,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { portalApi } from "../../lib/portalApi";
import { lmsApi } from "../../lib/lmsApi";
import { useApiResource } from "../../lib/hooks";
import { useSiteContent } from "../../lib/content";
import { formatDate, ROLE_LABELS } from "../../lib/site";
import { useSession } from "../../lib/useSession";
import { useFocusSection } from "../../lib/useFocusSection";
import {
  Panel,
  PortalPageHeader,
  StatCard,
  SessionHint,
} from "../../components/portal/PortalUI";
import { EmptyState, InlineNotice, StatusPill, statusTone } from "../../components/site/ui";

function durationLabel(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

export function StudentDashboard() {
  const session = useSession();
  const focus = useFocusSection();
  const { data: summary, error, reload } = useApiResource(() => portalApi.summary(), [session?.id]);
  const {
    data: learning,
    loading: learningLoading,
    error: learningError,
    reload: reloadLearning,
  } = useApiResource(() => lmsApi.dashboard(), [session?.id]);
  const { events } = useSiteContent();

  const name = session?.name ?? "Student";
  const application = summary?.application ?? null;
  const stats = learning?.stats;
  const maxWeekly = Math.max(1, ...(learning?.weekly.map((day) => day.count) ?? [0]));

  return (
    <div>
      <PortalPageHeader
        eyebrow="Student dashboard"
        title={
          <>
            Good to see you, {name.split(" ")[0]}.
            <span className="block text-teal-300">Keep following the science.</span>
          </>
        }
        description="Your learning, application status and recommended next steps, backed by your ISSDC student account."
        actions={
          <>
            <Link to="/portal/learning" className="btn-teal py-2 text-[11.5px]">
              <GraduationCap className="h-3.5 w-3.5" /> My learning
            </Link>
            <Link to="/gyaan" className="btn-ghost py-2 text-[11.5px]">
              Browse courses
            </Link>
          </>
        }
        aside={<SessionHint signedIn={Boolean(session)} role={session ? ROLE_LABELS[session.role] : "Guest"} />}
      />

      {error && (
        <InlineNotice tone="warning" className="mb-4">
          {error}{" "}
          <button type="button" onClick={reload} className="underline underline-offset-2">
            Try again
          </button>
        </InlineNotice>
      )}
      {learningError && (
        <InlineNotice tone="warning" className="mb-4">
          {learningError}{" "}
          <button type="button" onClick={reloadLearning} className="underline underline-offset-2">
            Try again
          </button>
        </InlineNotice>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Search className="h-4 w-4" />}
          label="Application"
          value={application?.status ?? "Not started"}
          delta={application?.id ?? "Open application tracking"}
          tone="blue"
        />
        <StatCard
          icon={<BookOpen className="h-4 w-4" />}
          label="Enrolled courses"
          value={String(stats?.enrolled ?? 0)}
          delta={`${stats?.inProgress ?? 0} in progress`}
          tone="teal"
        />
        <StatCard
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Lessons completed"
          value={String(stats?.lessonsCompleted ?? 0)}
          delta={durationLabel(stats?.minutesLearned ?? 0)}
          tone="teal"
        />
        <StatCard
          icon={<Trophy className="h-4 w-4" />}
          label="Certificates"
          value={String(stats?.certificates ?? 0)}
          delta={stats?.streak ? `${stats.streak}-day streak` : "Complete a course"}
          tone="saffron"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <Panel
            title="Application status"
            description={
              application
                ? `${application.programme} · submitted ${formatDate(application.submitted)}`
                : "No application on file yet"
            }
            action={
              application ? (
                <StatusPill tone={statusTone(application.status)}>{application.status}</StatusPill>
              ) : undefined
            }
          >
            {application ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">Application ID</p>
                    <p className="mt-0.5 font-mono text-[11px] font-semibold text-sci-200">{application.id}</p>
                  </div>
                  <Link to="/portal/applications" className="site-link-arrow text-[10.5px]">
                    Full timeline <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
                <ol className="mt-4 space-y-0">
                  {application.stages.map((stage, index) => (
                    <li key={stage.label} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border ${
                            stage.state === "complete"
                              ? "border-teal-400/30 bg-teal-400/15 text-teal-200"
                              : stage.state === "current"
                                ? "border-sci-400/40 bg-sci-500/20 text-sci-100"
                                : "border-white/10 bg-white/[0.03] text-slate-600"
                          }`}
                        >
                          {stage.state === "complete" ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <span className="font-mono text-[9px]">{index + 1}</span>
                          )}
                        </span>
                        {index < application.stages.length - 1 && <span className="my-1 w-px flex-1 bg-white/10" />}
                      </div>
                      <div className={index < application.stages.length - 1 ? "pb-3.5" : ""}>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[11.5px] font-semibold text-slate-200">{stage.label}</p>
                          {stage.state === "current" && <StatusPill tone="info">Now</StatusPill>}
                        </div>
                        <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{stage.detail}</p>
                        <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-600">
                          {stage.date}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <EmptyState
                icon={<Search className="h-5 w-5" />}
                title="No application yet"
                description="Start an application from the tracking workspace. The status of every stage will appear here."
                action={
                  <Link to="/portal/applications" className="btn-teal py-2 text-[11px]">
                    Start an application
                  </Link>
                }
              />
            )}
          </Panel>

          <Panel
            id="section-learning"
            className={focus === "learning" ? "ring-2 ring-teal-400/30" : undefined}
            title="Continue learning"
            description="Courses from GYAAN"
            action={
              <Link to="/portal/learning" className="text-[10px] font-semibold text-sci-300 hover:text-white">
                My learning
              </Link>
            }
          >
            {learningLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 2 }).map((_, index) => (
                  <div key={index} className="h-20 animate-pulse rounded-xl bg-white/[0.03]" />
                ))}
              </div>
            ) : learning && learning.continueLearning.length > 0 ? (
              <div className="space-y-2.5">
                {learning.continueLearning.map((item) => (
                  <Link
                    key={item.course.slug}
                    to={
                      item.lastLesson
                        ? `/gyaan/${item.course.slug}/lessons/${item.lastLesson.slug}`
                        : `/gyaan/${item.course.slug}`
                    }
                    className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5 transition-colors hover:border-teal-400/25 hover:bg-white/[0.04]"
                  >
                    <img
                      src={item.course.image}
                      alt=""
                      className="h-14 w-20 shrink-0 rounded-lg object-cover"
                      loading="lazy"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[11px] font-semibold text-slate-200 group-hover:text-white">
                          {item.course.title}
                        </p>
                        <span className="shrink-0 font-mono text-[8.5px] text-teal-300/80">{item.progress}%</span>
                      </div>
                      <p className="mt-0.5 truncate text-[9px] text-slate-500">
                        {item.lastLesson?.title ?? `${item.totalLessons} lessons`}
                      </p>
                      <div className="metric-track mt-1.5">
                        <div className="metric-fill" style={{ width: `${item.progress}%` }} />
                      </div>
                    </div>
                    <PlayCircle className="h-4 w-4 shrink-0 text-teal-300" />
                  </Link>
                ))}
                <div className="flex items-center justify-between gap-2 pt-1 text-[9.5px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Flame className="h-3 w-3 text-saffron-300" /> {stats?.streak ?? 0}-day streak
                  </span>
                  <Link to="/portal/learning" className="flex items-center gap-1 text-sci-300 hover:text-white">
                    Open my learning <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ) : (
              <EmptyState
                icon={<BookOpen className="h-5 w-5" />}
                title="No active courses yet"
                description="Explore the GYAAN catalogue and enrol in a course. Your progress and certificate will appear here."
                action={
                  <Link to="/gyaan" className="btn-teal py-2 text-[11px]">
                    Explore GYAAN
                  </Link>
                }
              />
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel
            title="This week"
            description="Lessons completed in the last seven days"
            action={
              learning ? (
                <span className="flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-500">
                  <Timer className="h-3 w-3" /> {durationLabel(stats?.minutesLearned ?? 0)}
                </span>
              ) : undefined
            }
          >
            {learning ? (
              <div>
                <div className="flex h-20 items-end gap-1.5">
                  {learning.weekly.map((day) => (
                    <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                      <div className="flex h-16 w-full items-end rounded bg-white/[0.03]">
                        <div
                          className="w-full rounded bg-gradient-to-t from-sci-500 to-teal-400"
                          style={{ height: `${Math.max(day.count ? 10 : 3, (day.count / maxWeekly) * 100)}%` }}
                          title={`${day.count} lesson${day.count === 1 ? "" : "s"}`}
                        />
                      </div>
                      <span className="font-mono text-[7.5px] uppercase text-slate-600">{day.label}</span>
                    </div>
                  ))}
                </div>
                <Link
                  to="/portal/learning"
                  className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2 text-[9.5px] text-slate-400 hover:text-white"
                >
                  <span className="flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-saffron-300" /> {stats?.certificates ?? 0} certificates earned
                  </span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ) : (
              <div className="h-24 animate-pulse rounded-xl bg-white/[0.03]" />
            )}
          </Panel>

          <Panel title="Recommended next" description="Courses you have not started">
            {learning?.recommended.length ? (
              <div className="space-y-2">
                {learning.recommended.map((course, index) => (
                  <Link
                    key={course.slug}
                    to={`/gyaan/${course.slug}`}
                    className="group flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 transition-colors hover:border-teal-400/25 hover:bg-white/[0.04]"
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-[9px] text-slate-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10.5px] font-semibold leading-snug text-slate-200 group-hover:text-white">
                        {course.title}
                      </p>
                      <p className="mt-0.5 flex items-center gap-2 text-[9px] text-slate-500">
                        {course.level} · <Clock className="h-2.5 w-2.5" /> {course.duration}
                      </p>
                    </div>
                    <ArrowRight className="mt-1 h-3 w-3 shrink-0 text-slate-600 group-hover:text-teal-300" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="py-3 text-center text-[10px] text-slate-500">
                You have enrolled in every course.
              </p>
            )}
          </Panel>

          <Panel
            title="Notifications"
            description="Recent account updates"
            action={
              <Link to="/portal/notifications" className="text-[10px] font-semibold text-sci-300 hover:text-white">
                View all
              </Link>
            }
          >
            {summary?.recentNotifications?.length ? (
              <div className="space-y-2">
                {summary.recentNotifications.map((notification) => (
                  <Link
                    key={notification.id}
                    to={notification.href}
                    className="flex items-start gap-2 rounded-lg p-1.5 hover:bg-white/[0.04]"
                  >
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        notification.unread ? "bg-teal-300" : "bg-slate-600"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-medium text-slate-300">{notification.title}</p>
                      <p className="truncate text-[9px] text-slate-600">{formatDate(notification.date)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="py-3 text-center text-[10px] text-slate-500">No notifications yet.</p>
            )}
          </Panel>

          <Panel title="Recent official updates" description="From ISSDC announcements">
            <div className="space-y-2">
              {events.slice(0, 2).map((event) => (
                <a
                  key={event.id}
                  href={event.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5 hover:bg-white/[0.04]"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-navy-950/40">
                    <CalendarDays className="h-3.5 w-3.5 text-teal-300" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-semibold text-slate-200">{event.title}</p>
                    <p className="text-[9px] text-slate-500">{formatDate(event.date)}</p>
                  </div>
                </a>
              ))}
              {events.length === 0 && <p className="py-2 text-center text-[10px] text-slate-500">No updates indexed.</p>}
            </div>
          </Panel>

          <div className="rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-teal-300" /> Ask about a mission
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
              The virtual assistant can explain missions, data services and where to find documentation.
            </p>
            <Link to="/portal/assistant" className="site-link-arrow mt-2 text-[10px]">
              Open assistant <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[10px] text-slate-500">
        <Bell className="h-3.5 w-3.5 text-sci-300" />
        Looking for an older application?{" "}
        <Link to="/portal/applications" className="text-sci-300 underline underline-offset-2 hover:text-white">
          Track by ID
        </Link>
        <Link to="/portal/learning" className="ml-auto flex items-center gap-1 hover:text-slate-300">
          Open my learning <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
