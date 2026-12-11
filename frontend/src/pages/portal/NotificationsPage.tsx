import {
  ArrowRight,
  Bell,
  BellRing,
  BookOpen,
  CalendarDays,
  CheckCheck,
  Database,
  FileText,
  Filter,
  Settings2,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { NOTIFICATIONS, type NotificationKind } from "../../data/portal";
import { formatDateTime } from "../../lib/site";
import { DemoBanner, Panel, PortalPageHeader } from "../../components/portal/PortalUI";
import { EmptyState, InlineNotice, SegmentedTabs, StatusPill } from "../../components/site/ui";
import { cn } from "../../lib/utils";

const FILTERS = ["All", "Unread"] as const;

const KIND_META: Record<NotificationKind, { icon: typeof Bell; label: string; classes: string }> = {
  application: { icon: FileText, label: "Application", classes: "border-sci-400/20 bg-sci-500/10 text-sci-300" },
  data: { icon: Database, label: "Data", classes: "border-teal-400/20 bg-teal-400/10 text-teal-300" },
  publication: { icon: BookOpen, label: "Publication", classes: "border-saffron-400/20 bg-saffron-400/10 text-saffron-300" },
  event: { icon: CalendarDays, label: "Event", classes: "border-white/10 bg-white/[0.04] text-slate-300" },
  system: { icon: Sparkles, label: "System", classes: "border-white/10 bg-white/[0.04] text-slate-300" },
};

export function NotificationsPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [items, setItems] = useState(NOTIFICATIONS);
  const [preferences, setPreferences] = useState({ applications: true, data: true, publications: true, events: false });

  const unread = items.filter((item) => item.unread).length;
  const visible = useMemo(
    () => (filter === "Unread" ? items.filter((item) => item.unread) : items),
    [filter, items],
  );

  const markAll = () => setItems((current) => current.map((item) => ({ ...item, unread: false })));
  const toggleRead = (id: string) =>
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, unread: !item.unread } : item)),
    );

  return (
    <div>
      <PortalPageHeader
        eyebrow="Notification centre"
        title={
          <>
            Everything that needs
            <span className="block text-teal-300">your attention.</span>
          </>
        }
        description="Application updates, data approvals, publication decisions and sample event alerts in one place."
        actions={
          <>
            <button type="button" onClick={markAll} disabled={unread === 0} className="btn-primary py-2 text-[11.5px]">
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
            <Link to="/portal/applications" className="btn-ghost py-2 text-[11.5px]">
              Application tracking
            </Link>
          </>
        }
        aside={
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-center">
            <p className="font-site text-[24px] font-semibold leading-none text-white">{unread}</p>
            <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.13em] text-slate-500">Unread alerts</p>
          </div>
        }
      />

      <DemoBanner>
        Notifications are sample records. Actions only update this browser session and are not synchronized anywhere.
      </DemoBanner>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedTabs options={FILTERS} value={filter} onChange={setFilter} />
            <p className="flex items-center gap-1.5 text-[10px] text-slate-500">
              <Filter className="h-3 w-3" /> {visible.length} of {items.length} notifications
            </p>
          </div>

          <div className="mt-3 space-y-2">
            {visible.length === 0 ? (
              <EmptyState
                icon={<Bell className="h-5 w-5" />}
                title="No unread notifications"
                description="You are all caught up in this demo. Switch to All to review earlier updates."
                action={
                  <button type="button" className="btn-ghost py-2 text-[11px]" onClick={() => setFilter("All")}>
                    View all notifications
                  </button>
                }
              />
            ) : (
              visible.map((notification) => {
                const meta = KIND_META[notification.kind];
                const Icon = meta.icon;
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      "relative rounded-2xl border p-3.5 transition-colors",
                      notification.unread
                        ? "border-sci-400/20 bg-sci-500/[0.05]"
                        : "border-white/[0.07] bg-white/[0.02]",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl border", meta.classes)}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[11.5px] font-semibold text-slate-100">{notification.title}</p>
                          <StatusPill tone="neutral">{meta.label}</StatusPill>
                          {notification.unread && (
                            <span className="flex items-center gap-1 rounded-full border border-teal-400/20 bg-teal-400/10 px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-teal-200">
                              <span className="h-1 w-1 rounded-full bg-teal-300" /> New
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">{notification.body}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-600">
                            {formatDateTime(notification.date)}
                          </span>
                          <Link
                            to={notification.href}
                            className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-sci-300 hover:text-white"
                          >
                            Open <ArrowRight className="h-2.5 w-2.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleRead(notification.id)}
                            className="ml-auto text-[9px] text-slate-500 hover:text-slate-300"
                          >
                            Mark as {notification.unread ? "read" : "unread"}
                          </button>
                        </div>
                      </div>
                    </div>
                    <span className="absolute right-3 top-3 font-mono text-[7.5px] uppercase tracking-[0.1em] text-amber-300/50">
                      Sample
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Panel title="Notification preferences" description="Concept settings, stored locally only">
            <div className="space-y-2.5">
              {[
                ["applications", "Application updates", "Status changes and action-required alerts."],
                ["data", "Data requests", "Approvals, processing updates and access changes."],
                ["publications", "Publication decisions", "Review outcomes and revision requests."],
                ["events", "Events & webinars", "Calendar reminders for sample sessions."],
              ].map(([key, label, body]) => {
                const id = key as keyof typeof preferences;
                return (
                  <label
                    key={key}
                    className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
                  >
                    <span>
                      <span className="block text-[10.5px] font-semibold text-slate-200">{label}</span>
                      <span className="mt-0.5 block text-[9px] leading-relaxed text-slate-500">{body}</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={preferences[id]}
                      aria-label={label}
                      onClick={() => setPreferences((current) => ({ ...current, [id]: !current[id] }))}
                      className={cn(
                        "relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition-colors",
                        preferences[id]
                          ? "border-teal-400/40 bg-teal-500/70"
                          : "border-white/15 bg-white/[0.06]",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white transition-all",
                          preferences[id] ? "left-[18px]" : "left-0.5 bg-slate-400",
                        )}
                      />
                    </button>
                  </label>
                );
              })}
            </div>
            <InlineNotice tone="info" className="mt-3" icon={<Settings2 className="h-3.5 w-3.5" />}>
              Preferences are not persisted. They reset when the page is reloaded.
            </InlineNotice>
          </Panel>

          <Panel title="Notification sources" description="Where concept alerts come from">
            <div className="space-y-2">
              {[
                ["Applications", "/portal/applications"],
                ["Data requests", "/portal/scientist"],
                ["Publications", "/portal/author"],
                ["Events", "/events"],
                ["System", "/portal/admin"],
              ].map(([label, to]) => (
                <Link
                  key={label}
                  to={to}
                  className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[10px] text-slate-400 hover:bg-white/[0.04] hover:text-white"
                >
                  <span className="flex items-center gap-2">
                    <BellRing className="h-3 w-3 text-slate-600" /> {label}
                  </span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </Panel>

          <div className="rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <Bell className="h-3.5 w-3.5 text-teal-300" /> A note on real notifications
            </p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-slate-400">
              A production ISSDC portal would require verified accounts, server-side events and a notification delivery
              system. None of that is implemented here.
            </p>
            <Link to="/contact" className="site-link-arrow mt-2 text-[10px]">
              Contact & help <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
