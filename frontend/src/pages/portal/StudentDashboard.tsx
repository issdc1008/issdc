import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Search,
  Sparkles,
  Trophy,
} from "lucide-react";
import { Link } from "react-router-dom";
import { EVENTS, LEARNING_PATHS } from "../../data/site";
import { APPLICATIONS, NOTIFICATIONS, STUDENT_PROGRESS, STUDENT_RECOMMENDATIONS } from "../../data/portal";
import { formatDate, ROLE_LABELS } from "../../lib/site";
import { useDemoSession } from "../../lib/useDemoSession";
import { useFocusSection } from "../../lib/useFocusSection";
import { DemoBanner, Panel, PortalPageHeader, ProgressBar, SessionHint, StatCard } from "../../components/portal/PortalUI";
import { StatusPill, statusTone } from "../../components/site/ui";

export function StudentDashboard() {
  const session = useDemoSession();
  const focus = useFocusSection();
  const name = session?.name ?? "Student";
  const application = APPLICATIONS[0];
  const totalModules = STUDENT_PROGRESS.reduce((total, item) => {
    const path = LEARNING_PATHS.find((entry) => entry.id === item.pathId);
    return total + (path?.modules.length ?? 0);
  }, 0);
  const completedModules = Math.round(
    STUDENT_PROGRESS.reduce((total, item) => {
      const path = LEARNING_PATHS.find((entry) => entry.id === item.pathId);
      return total + ((path?.modules.length ?? 0) * item.progress) / 100;
    }, 0),
  );
  const averageProgress = Math.round(
    STUDENT_PROGRESS.reduce((total, item) => total + item.progress, 0) / Math.max(1, STUDENT_PROGRESS.length),
  );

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
        description="Your learning progress, application status and recommended next steps — all in one demo workspace."
        actions={
          <>
            <Link to="/gyaan" className="btn-teal py-2 text-[11.5px]">
              <GraduationCap className="h-3.5 w-3.5" /> Learning pathways
            </Link>
            <Link to="/portal/applications" className="btn-ghost py-2 text-[11.5px]">
              Track application
            </Link>
          </>
        }
        aside={<SessionHint signedIn={Boolean(session)} role={session ? ROLE_LABELS[session.role] : "Guest"} />}
      />

      <DemoBanner />

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Search className="h-4 w-4" />} label="Application" value={application.status} delta={application.id} tone="blue" />
        <StatCard icon={<BookOpen className="h-4 w-4" />} label="Active pathways" value={String(STUDENT_PROGRESS.length)} delta="3 available" tone="teal" />
        <StatCard icon={<CheckCircle2 className="h-4 w-4" />} label="Modules complete" value={`${completedModules}/${totalModules}`} delta={`${averageProgress}% average`} tone="teal" />
        <StatCard icon={<Trophy className="h-4 w-4" />} label="Next milestone" value="Eligibility" delta="In progress" tone="saffron" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <Panel
            title="Application status"
            description={`${application.programme} · submitted ${formatDate(application.submitted)}`}
            action={<StatusPill tone={statusTone(application.status)}>{application.status}</StatusPill>}
          >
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
                    <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-600">{stage.date}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel
            id="section-learning"
            className={focus === "learning" ? "ring-2 ring-teal-400/30" : undefined}
            title="Learning progress"
            description="Paths from the GYAAN concept portal"
            action={
              <Link to="/gyaan" className="text-[10px] font-semibold text-sci-300 hover:text-white">
                Browse all
              </Link>
            }
          >
            <div className="space-y-4">
              {STUDENT_PROGRESS.map((item) => {
                const path = LEARNING_PATHS.find((entry) => entry.id === item.pathId);
                if (!path) return null;
                const completed = Math.round((path.modules.length * item.progress) / 100);
                return (
                  <div key={item.pathId}>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-teal-400/20 bg-teal-400/10 text-teal-300">
                          <BookOpen className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[11.5px] font-semibold text-slate-200">{path.title}</p>
                          <p className="text-[9px] text-slate-500">{path.level} · {path.duration}</p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[9px] text-slate-500">
                        {completed}/{path.modules.length} modules
                      </span>
                    </div>
                    <ProgressBar value={item.progress} />
                  </div>
                );
              })}
            </div>
            <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-[10px] leading-relaxed text-slate-500">
              <Compass className="mr-1 inline h-3 w-3 text-teal-300" />
              Progress is illustrative. Pathways and modules are sample learning content, not official ISRO courses.
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Recommended next steps" description="Based on the demo learning profile">
            <div className="space-y-2">
              {STUDENT_RECOMMENDATIONS.map((item, index) => (
                <Link
                  key={item.title}
                  to={item.href}
                  className="group flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 transition-colors hover:border-teal-400/25 hover:bg-white/[0.04]"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-[9px] text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10.5px] font-semibold leading-snug text-slate-200 group-hover:text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 flex items-center gap-2 text-[9px] text-slate-500">
                      {item.type} · <Clock className="h-2.5 w-2.5" /> {item.minutes} min
                    </p>
                  </div>
                  <ArrowRight className="mt-1 h-3 w-3 shrink-0 text-slate-600 group-hover:text-teal-300" />
                </Link>
              ))}
            </div>
          </Panel>

          <Panel
            title="Notifications"
            description="Recent demo updates"
            action={
              <Link to="/portal/notifications" className="text-[10px] font-semibold text-sci-300 hover:text-white">
                View all
              </Link>
            }
          >
            <div className="space-y-2">
              {NOTIFICATIONS.slice(0, 4).map((notification) => (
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
          </Panel>

          <Panel title="Recent official updates" description="From ISSDC announcements">
            <div className="space-y-2">
              {EVENTS.slice(0, 2).map((event) => (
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
        <Link to="/register" className="ml-auto flex items-center gap-1 hover:text-slate-300">
          Switch demo role <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
