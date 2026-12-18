import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  FileStack,
  Gauge,
  LayoutDashboard,
  ShieldCheck,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { PortalUser } from "../../data/portal";
import { portalApi } from "../../lib/portalApi";
import { useApiResource, useNotice } from "../../lib/hooks";
import { formatDate, ROLE_LABELS } from "../../lib/site";
import { useSession } from "../../lib/useSession";
import {
  Panel,
  PortalPageHeader,
  ProgressBar,
  RecordNotice,
  SessionHint,
  StatCard,
} from "../../components/portal/PortalUI";
import { InlineNotice, StatusPill, statusTone } from "../../components/site/ui";

const STAT_TONES = ["blue", "teal", "saffron", "neutral"] as const;

export function AdminDashboard() {
  const session = useSession();
  const metricsResource = useApiResource(() => portalApi.metrics(), [session?.id]);
  const activityResource = useApiResource(() => portalApi.activity(), [session?.id]);
  const contentResource = useApiResource(() => portalApi.content(), [session?.id]);
  const usersResource = useApiResource(() => portalApi.users(), [session?.id]);
  const { notice, tone, show, clear } = useNotice();

  const metrics = metricsResource.data;
  const activity = activityResource.data ?? [];
  const content = contentResource.data ?? [];
  const users: PortalUser[] = usersResource.data ?? [];

  const weekly = metrics?.weekly ?? [];
  const maxActivity = Math.max(1, ...weekly.map((item) => item.value));
  const published = content.filter((record) => record.status === "Published").length;
  const review = content.filter((record) => record.status === "In review").length;
  const drafts = content.filter((record) => record.status === "Draft").length;

  const stats = [
    { label: "Registered users", value: String(metrics?.users ?? 0), delta: "All roles", icon: Users },
    { label: "Applications", value: String(metrics?.applications ?? 0), delta: "Across programmes", icon: FileStack },
    { label: "Submissions", value: String(metrics?.submissions ?? 0), delta: `${metrics?.submissionReviews ?? 0} awaiting decision`, icon: BookOpen },
    { label: "Content items", value: String(metrics?.content ?? 0), delta: `${review} in review`, icon: FileStack },
  ];

  const weeklyTotal = weekly.reduce((total, item) => total + item.value, 0);
  const peak = weekly.reduce(
    (best, item) => (item.value > best.value ? item : best),
    weekly[0] ?? { day: "—", value: 0 },
  );

  const updateUser = async (user: PortalUser, body: { role?: string; is_active?: boolean }) => {
    try {
      await portalApi.updateUser(user.id, body);
      show(`${user.name} updated.`);
      usersResource.reload();
      activityResource.reload();
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The user could not be updated.", "error");
    }
  };

  const error =
    metricsResource.error || activityResource.error || contentResource.error || usersResource.error;

  return (
    <div>
      <PortalPageHeader
        eyebrow="Administration"
        title={
          <>
            Keep the portal
            <span className="block text-sci-300">clear, current and trustworthy.</span>
          </>
        }
        description="Content operations, user roles, publishing status and live portal metrics."
        actions={
          <>
            <Link to="/portal/submissions" className="btn-primary py-2 text-[11.5px]">
              <FileCheck2 className="h-3.5 w-3.5" /> Submission review
            </Link>
            <Link to="/portal/content" className="btn-ghost py-2 text-[11.5px]">
              <FileStack className="h-3.5 w-3.5" /> Content management
            </Link>
            <Link to="/portal/notifications" className="btn-ghost py-2 text-[11.5px]">
              <Bell className="h-3.5 w-3.5" /> Notifications
            </Link>
          </>
        }
        aside={<SessionHint signedIn={Boolean(session)} role={session ? ROLE_LABELS[session.role] : "Guest"} />}
      />

      {notice && <RecordNotice message={notice} tone={tone} onDismiss={clear} />}
      {error && (
        <InlineNotice tone="warning" className="mb-4">
          {error}{" "}
          <button
            type="button"
            onClick={() => {
              metricsResource.reload();
              activityResource.reload();
              contentResource.reload();
              usersResource.reload();
            }}
            className="underline underline-offset-2"
          >
            Try again
          </button>
        </InlineNotice>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon ?? LayoutDashboard;
          return (
            <StatCard
              key={stat.label}
              icon={<Icon className="h-4 w-4" />}
              label={stat.label}
              value={stat.value}
              delta={stat.delta}
              tone={STAT_TONES[index] ?? "blue"}
            />
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          <Panel
            title="Weekly portal activity"
            description="Audit-log events in the last seven days"
            action={<StatusPill tone="neutral">Live metric</StatusPill>}
          >
            <div className="flex h-40 items-end gap-2 sm:gap-3">
              {weekly.map((item) => (
                <div key={item.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="font-mono text-[8px] text-slate-500">{item.value}</span>
                  <div className="flex h-28 w-full items-end rounded-md bg-white/[0.03]">
                    <div
                      className="w-full rounded-md bg-gradient-to-t from-sci-600 via-sci-500 to-teal-400 transition-all"
                      style={{ height: `${Math.max(6, (item.value / maxActivity) * 100)}%` }}
                      title={`${item.day}: ${item.value}`}
                    />
                  </div>
                  <span className="font-mono text-[8.5px] uppercase tracking-wider text-slate-500">{item.day}</span>
                </div>
              ))}
              {weekly.length === 0 && (
                <p className="w-full py-10 text-center text-[10px] text-slate-500">No activity recorded yet.</p>
              )}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-3">
              {[
                ["Peak day", peak.day],
                ["Weekly total", String(weeklyTotal)],
                ["Avg / day", String(Math.round(weeklyTotal / Math.max(1, weekly.length)))],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">{label}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-slate-200">{value}</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="Content queue"
            description={`${published} published · ${review} in review · ${drafts} draft`}
            action={
              <Link to="/portal/content" className="text-[10px] font-semibold text-sci-300 hover:text-white">
                Open manager
              </Link>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[8.5px] uppercase tracking-[0.13em] text-slate-500">
                    <th className="pb-2 pr-3 font-medium">Item</th>
                    <th className="pb-2 pr-3 font-medium">Type</th>
                    <th className="pb-2 pr-3 font-medium">Owner</th>
                    <th className="pb-2 pr-3 font-medium">Updated</th>
                    <th className="pb-2 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {content.slice(0, 6).map((record) => (
                    <tr key={record.id} className="border-b border-white/[0.05] last:border-0">
                      <td className="max-w-[240px] py-2.5 pr-3">
                        <p className="truncate text-[10.5px] font-semibold text-slate-200">{record.title}</p>
                        <p className="font-mono text-[8px] text-slate-600">
                          {record.id} · {record.mission || "General"}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3 text-[9.5px] text-slate-400">{record.type}</td>
                      <td className="py-2.5 pr-3 text-[9.5px] text-slate-400">{record.owner}</td>
                      <td className="py-2.5 pr-3 font-mono text-[9px] text-slate-500">{formatDate(record.updated)}</td>
                      <td className="py-2.5 text-right">
                        <StatusPill tone={statusTone(record.status)}>{record.status}</StatusPill>
                      </td>
                    </tr>
                  ))}
                  {content.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[10px] text-slate-500">
                        No content records yet. Create one from content management.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Portal health" description="Database-backed workspace status">
            <div className="space-y-3">
              {[
                ["Public content", 100, "Served from the content database"],
                ["Mission records", 100, `${content.length} content items tracked`],
                ["User accounts", 100, `${users.length} registered`],
                ["Open reviews", metrics?.openReviews ? 70 : 100, `${metrics?.openReviews ?? 0} pending`],
              ].map(([label, value, note]) => (
                <div key={label as string}>
                  <ProgressBar value={value as number} label={label as string} />
                  <p className="mt-0.5 text-[8.5px] text-slate-600">{note}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-teal-400/15 bg-teal-500/[0.06] p-3 text-[9.5px] leading-relaxed text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-300" />
              Sessions, roles and audit records are verified and stored on the server.
            </div>
          </Panel>

          <Panel title="Recent activity" description="Latest audited actions">
            <div className="space-y-3">
              {activity.slice(0, 6).map((entry) => (
                <div key={entry.id} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04]">
                    <Activity className="h-3 w-3 text-sci-300" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] leading-snug text-slate-300">
                      <span className="font-semibold text-white">{entry.actor}</span> {entry.action}
                      {entry.detail && <span className="text-slate-500"> · {entry.detail}</span>}
                    </p>
                    <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">
                      {formatDate(entry.time)}
                    </p>
                  </div>
                </div>
              ))}
              {activity.length === 0 && <p className="py-3 text-center text-[10px] text-slate-500">No activity yet.</p>}
            </div>
          </Panel>

          <Panel title="User roles" description="Change roles or deactivate accounts">
            <div className="space-y-2">
              {users.slice(0, 6).map((user) => (
                <div key={user.id} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
                  <div className="flex items-center gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10.5px] font-semibold text-slate-200">{user.name}</p>
                      <p className="truncate text-[9px] text-slate-500">{user.email}</p>
                    </div>
                    <select
                      value={user.role}
                      onChange={(event) => updateUser(user, { role: event.target.value })}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-1.5 py-1 text-[9px] text-slate-300"
                      aria-label={`Role for ${user.name}`}
                    >
                      {(["student", "author", "scientist", "admin"] as const).map((role) => (
                        <option key={role} value={role} className="bg-navy-900">
                          {ROLE_LABELS[role]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => updateUser(user, { is_active: !user.isActive })}
                      className={`rounded-lg border px-1.5 py-1 text-[8.5px] ${
                        user.isActive
                          ? "border-teal-400/20 bg-teal-400/10 text-teal-200"
                          : "border-rose-400/20 bg-rose-400/10 text-rose-200"
                      }`}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </button>
                  </div>
                </div>
              ))}
              {users.length === 0 && <p className="py-3 text-center text-[10px] text-slate-500">No users found.</p>}
            </div>
          </Panel>

          <Panel title="Quick actions" description="Administration operations">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Add content", to: "/portal/content", icon: FileStack },
                { label: "Review submissions", to: "/portal/submissions", icon: CheckCircle2 },
                { label: "Send notice", to: "/portal/notifications", icon: Bell },
                { label: "Public site", to: "/", icon: LayoutDashboard },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.label}
                    to={action.to}
                    className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-2.5 py-2 text-[10px] text-slate-300 hover:border-sci-400/25 hover:bg-white/[0.04] hover:text-white"
                  >
                    <Icon className="h-3.5 w-3.5 text-sci-300" /> {action.label}
                  </Link>
                );
              })}
            </div>
          </Panel>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { icon: TrendingUp, title: "Content velocity", value: `${published} published`, note: "Current database state" },
          { icon: Gauge, title: "Review queue", value: `${review} items`, note: "Awaiting publication" },
          { icon: ArrowUpRight, title: "Audit trail", value: `${activity.length} events`, note: "Most recent actions" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-sci-400/20 bg-sci-500/10 text-sci-300">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10.5px] font-semibold text-white">{item.value}</p>
                <p className="text-[9px] text-slate-500">
                  {item.title} · {item.note}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[10px] text-slate-500">
        <Wrench className="h-3.5 w-3.5 text-sci-300" />
        Role changes take effect on the user's next request; deactivated accounts are signed out immediately.
        <Link to="/portal/content" className="ml-auto flex items-center gap-1 text-sci-300 hover:text-white">
          Manage content <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
