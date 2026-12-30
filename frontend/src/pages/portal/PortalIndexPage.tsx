import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Bot,
  FileStack,
  GraduationCap,
  LayoutDashboard,
  Microscope,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ROLE_LABELS } from "../../lib/site";
import { useSession } from "../../lib/useSession";
import { useApiResource } from "../../lib/hooks";
import { portalApi } from "../../lib/portalApi";
import type { PortalRole } from "../../data/portal";
import { Panel, PortalPageHeader, StatCard } from "../../components/portal/PortalUI";
import { StatusPill } from "../../components/site/ui";

const DASHBOARDS = [
  {
    key: "student" as const,
    role: "Student",
    to: "/portal/student",
    icon: GraduationCap,
    title: "Student workspace",
    description: "Learning progress, recommendations, application status and saved opportunities.",
    tone: "teal" as const,
    highlights: ["Pathway progress", "Application timeline", "Recommended next steps"],
  },
  {
    key: "author" as const,
    role: "Author",
    to: "/portal/author",
    icon: BookOpen,
    title: "Author workspace",
    description: "Manuscript submissions, review stages and editorial communication.",
    tone: "blue" as const,
    highlights: ["Submission tracker", "Review status", "New drafts"],
  },
  {
    key: "scientist" as const,
    role: "Scientist",
    to: "/portal/scientist",
    icon: Microscope,
    title: "Collaboration workspace",
    description: "Research projects, data requests, collaborators and proposal status.",
    tone: "blue" as const,
    highlights: ["Project progress", "Data requests", "Team records"],
  },
  {
    key: "admin" as const,
    role: "Administrator",
    to: "/portal/admin",
    icon: ShieldCheck,
    title: "Administration workspace",
    description: "Content queue, portal activity, live metrics and publishing tools.",
    tone: "saffron" as const,
    highlights: ["Content queue", "Activity metrics", "User roles"],
  },
];

const QUICK_LINKS: { label: string; to: string; icon: typeof Search; body: string; role?: PortalRole }[] = [
  { label: "Application tracking", to: "/portal/applications", icon: Search, body: "Track an application by ID." },
  { label: "Notification centre", to: "/portal/notifications", icon: Bell, body: "Review portal updates and data alerts." },
  { label: "Content management", to: "/portal/content", icon: FileStack, body: "Create and publish content.", role: "admin" },
  { label: "Virtual assistant", to: "/portal/assistant", icon: Bot, body: "Ask about missions, data or navigation." },
];

export function PortalIndexPage() {
  const session = useSession();
  const { data: summary } = useApiResource(() => (session ? portalApi.summary() : Promise.resolve(null)), [session?.id]);
  const unread = summary?.unread ?? 0;
  const dashboards = session ? DASHBOARDS.filter((item) => item.key === session.role) : DASHBOARDS;
  const quickLinks = QUICK_LINKS.filter((item) => !session || !item.role || item.role === session.role);

  return (
    <div>
      <PortalPageHeader
        eyebrow="ISSDC portal"
        title={
          <>
            Welcome{session ? `, ${session.name.split(" ")[0]}` : ""} to the{" "}
            <span className="text-sci-300">portal.</span>
          </>
        }
        description="Student, author, scientist and administration workspaces, backed by your verified account."
        actions={
          <>
            {session ? (
              <StatusPill tone="teal" dot>
                {ROLE_LABELS[session.role]} session
              </StatusPill>
            ) : (
              <>
                <Link to="/login" className="btn-primary py-2 text-[11.5px]">
                  <UserRound className="h-3.5 w-3.5" /> Sign in
                </Link>
                <Link to="/register" className="btn-ghost py-2 text-[11.5px]">
                  Create an account
                </Link>
              </>
            )}
          </>
        }
        aside={
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
            <StatCard icon={<LayoutDashboard className="h-4 w-4" />} label="Workspaces" value="4" tone="blue" />
            <StatCard icon={<Bell className="h-4 w-4" />} label="Unread alerts" value={String(unread)} tone="teal" />
          </div>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {dashboards.map((dashboard) => {
          const Icon = dashboard.icon;
          return (
            <Link
              key={dashboard.to}
              to={dashboard.to}
              className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 transition-all hover:-translate-y-0.5 hover:border-sci-400/25 hover:shadow-blueglow sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`grid h-10 w-10 place-items-center rounded-xl border ${
                    dashboard.tone === "teal"
                      ? "border-teal-400/20 bg-teal-400/10 text-teal-300"
                      : dashboard.tone === "saffron"
                        ? "border-saffron-400/20 bg-saffron-400/10 text-saffron-300"
                        : "border-sci-400/20 bg-sci-500/10 text-sci-300"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <StatusPill tone="neutral">{dashboard.role}</StatusPill>
              </div>
              <p className="mt-3 font-site text-[16px] font-semibold text-white">{dashboard.title}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{dashboard.description}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {dashboard.highlights.map((highlight) => (
                  <span
                    key={highlight}
                    className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] text-slate-500"
                  >
                    {highlight}
                  </span>
                ))}
              </div>
              <span className="mt-3 flex items-center gap-1.5 text-[10.5px] font-semibold text-sci-300">
                Open workspace
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel title="Shared tools" description="Common to every role">
          <div className="grid gap-2 sm:grid-cols-2">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="group flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 transition-colors hover:border-sci-400/25 hover:bg-white/[0.04]"
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-sci-300" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-slate-200">{link.label}</p>
                    <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-500">{link.body}</p>
                  </div>
                  <ArrowUpRight className="ml-auto h-3 w-3 shrink-0 text-slate-600 group-hover:text-sci-300" />
                </Link>
              );
            })}
          </div>
        </Panel>

        <Panel
          title="Recent notifications"
          description={session ? "Latest account alerts" : "Sign in to see your alerts"}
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
                  className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 hover:bg-white/[0.04]"
                >
                  <span
                    className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${
                      notification.unread ? "bg-teal-300" : "bg-slate-600"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[10.5px] font-medium text-slate-200">{notification.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-[9.5px] text-slate-500">{notification.body}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-[10px] text-slate-500">
              {session ? "No notifications yet." : "Sign in to view notifications."}
            </p>
          )}
        </Panel>
      </div>

      <div className="mt-4 rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-4">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
            <div>
              <p className="text-[11.5px] font-semibold text-white">Not sure where to start?</p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                The public GYAAN and VIGYAAN pages explain the learning and publication programmes behind the portals.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link to="/gyaan" className="btn-ghost py-2 text-[10.5px]">
              GYAAN
            </Link>
            <Link to="/vigyaan" className="btn-teal py-2 text-[10.5px]">
              VIGYAAN
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
