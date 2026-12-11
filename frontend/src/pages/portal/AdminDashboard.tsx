import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckCircle2,
  FileStack,
  Gauge,
  LayoutDashboard,
  ShieldCheck,
  TrendingUp,
  Users,
  Wrench,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ADMIN_ACTIVITY, ADMIN_STATS, CONTENT_RECORDS, WEEKLY_ACTIVITY } from "../../data/portal";
import { formatDate, ROLE_LABELS } from "../../lib/site";
import { useDemoSession } from "../../lib/useDemoSession";
import { DemoBanner, Panel, PortalPageHeader, ProgressBar, SessionHint, StatCard } from "../../components/portal/PortalUI";
import { StatusPill, statusTone } from "../../components/site/ui";

const STAT_ICONS = [FileStack, BookOpen, Users, FileStack];
const STAT_TONES = ["blue", "teal", "saffron", "neutral"] as const;

export function AdminDashboard() {
  const session = useDemoSession();
  const maxActivity = Math.max(...WEEKLY_ACTIVITY.map((item) => item.value));
  const published = CONTENT_RECORDS.filter((record) => record.status === "Published").length;
  const review = CONTENT_RECORDS.filter((record) => record.status === "In review").length;
  const drafts = CONTENT_RECORDS.filter((record) => record.status === "Draft").length;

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
        description="A concept administration workspace for content operations, publishing status and mock portal metrics."
        actions={
          <>
            <Link to="/portal/content" className="btn-primary py-2 text-[11.5px]">
              <FileStack className="h-3.5 w-3.5" /> Content management
            </Link>
            <Link to="/portal/notifications" className="btn-ghost py-2 text-[11.5px]">
              <Bell className="h-3.5 w-3.5" /> Notifications
            </Link>
          </>
        }
        aside={<SessionHint signedIn={Boolean(session)} role={session ? ROLE_LABELS[session.role] : "Guest"} />}
      />

      <DemoBanner>
        Frontend-only demo. Metrics, users, reviews and activity are illustrative and are not connected to a database or
        analytics service.
      </DemoBanner>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {ADMIN_STATS.map((stat, index) => {
          const Icon = STAT_ICONS[index] ?? LayoutDashboard;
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
            description="Illustrative sessions, not analytics data"
            action={<StatusPill tone="neutral">Demo metric</StatusPill>}
          >
            <div className="flex h-40 items-end gap-2 sm:gap-3">
              {WEEKLY_ACTIVITY.map((item) => (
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
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-3">
              {[
                ["Peak day", "Thursday"],
                ["Weekly total", String(WEEKLY_ACTIVITY.reduce((total, item) => total + item.value, 0))],
                ["Avg / day", String(Math.round(WEEKLY_ACTIVITY.reduce((total, item) => total + item.value, 0) / WEEKLY_ACTIVITY.length))],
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
                  {CONTENT_RECORDS.slice(0, 6).map((record) => (
                    <tr key={record.id} className="border-b border-white/[0.05] last:border-0">
                      <td className="max-w-[240px] py-2.5 pr-3">
                        <p className="truncate text-[10.5px] font-semibold text-slate-200">{record.title}</p>
                        <p className="font-mono text-[8px] text-slate-600">{record.id} · {record.mission}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-[9.5px] text-slate-400">{record.type}</td>
                      <td className="py-2.5 pr-3 text-[9.5px] text-slate-400">{record.owner}</td>
                      <td className="py-2.5 pr-3 font-mono text-[9px] text-slate-500">{formatDate(record.updated)}</td>
                      <td className="py-2.5 text-right">
                        <StatusPill tone={statusTone(record.status)}>{record.status}</StatusPill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Portal health" description="Concept checklist">
            <div className="space-y-3">
              {[
                ["Public pages", 100, "All routes render"],
                ["Mission records", 92, "11 seeded missions"],
                ["Document links", 100, "25 official PDFs"],
                ["Search index", 96, "Pages, missions, docs"],
              ].map(([label, value, note]) => (
                <div key={label as string}>
                  <ProgressBar value={value as number} label={label as string} />
                  <p className="mt-0.5 text-[8.5px] text-slate-600">{note}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-3 text-[9.5px] leading-relaxed text-amber-100/70">
              <Wrench className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              Backend, database and authentication are intentionally not connected in this concept.
            </div>
          </Panel>

          <Panel title="Recent activity" description="Simulated editorial activity">
            <div className="space-y-3">
              {ADMIN_ACTIVITY.map((activity, index) => (
                <div key={index} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04]">
                    <Activity className="h-3 w-3 text-sci-300" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] leading-snug text-slate-300">
                      <span className="font-semibold text-white">{activity.actor}</span> {activity.action}
                    </p>
                    <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Quick actions" description="Demo operations">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Add content", to: "/portal/content", icon: FileStack },
                { label: "Review queue", to: "/portal/content", icon: CheckCircle2 },
                { label: "Send notice", to: "/portal/notifications", icon: Bell },
                { label: "View users", to: "/portal/admin", icon: Users },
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

          <div className="rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-300" /> Editorial principle
            </p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-slate-400">
              Every official-looking claim should link to a source. Sample content must stay clearly labelled.
            </p>
            <Link to="/documents" className="site-link-arrow mt-2 text-[10px]">
              Document archive <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { icon: TrendingUp, title: "Content velocity", value: "6 items this week", note: "Mock editorial metric" },
          { icon: Gauge, title: "Review turnaround", value: "3.8 days average", note: "Illustrative only" },
          { icon: ArrowUpRight, title: "Official links", value: "25 documents", note: "Real ISSDC PDFs" },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-sci-400/20 bg-sci-500/10 text-sci-300">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10.5px] font-semibold text-white">{item.value}</p>
                <p className="text-[9px] text-slate-500">{item.title} · {item.note}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
