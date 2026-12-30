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
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { NotificationKind, PortalRole } from "../../data/portal";
import { portalApi } from "../../lib/portalApi";
import { useApiResource, useNotice } from "../../lib/hooks";
import { formatDateTime } from "../../lib/site";
import { useSession } from "../../lib/useSession";
import { Panel, PortalPageHeader, RecordNotice } from "../../components/portal/PortalUI";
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

const SOURCES_BY_ROLE: Record<PortalRole, [string, string][]> = {
  student: [
    ["My learning", "/portal/learning"],
    ["Applications", "/portal/applications"],
    ["GYAAN catalogue", "/gyaan"],
    ["Events", "/events"],
  ],
  author: [
    ["Author workspace", "/portal/author"],
    ["Applications", "/portal/applications"],
    ["VIGYAAN catalogue", "/vigyaan"],
    ["Events", "/events"],
  ],
  scientist: [
    ["Research workspace", "/portal/scientist"],
    ["Applications", "/portal/applications"],
    ["Research & collaboration", "/research"],
    ["Events", "/events"],
  ],
  admin: [
    ["Submission review", "/portal/submissions"],
    ["Content management", "/portal/content"],
    ["Applications", "/portal/applications"],
    ["Administration", "/portal/admin"],
  ],
};

export function NotificationsPage() {
  const session = useSession();
  const { data, loading, error, reload } = useApiResource(() => portalApi.notifications(), [session?.id]);
  const { notice, tone, show, clear } = useNotice();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [busy, setBusy] = useState(false);
  const items = data ?? [];

  const unread = items.filter((item) => item.unread).length;
  const visible = useMemo(
    () => (filter === "Unread" ? items.filter((item) => item.unread) : items),
    [filter, items],
  );

  const markAll = async () => {
    if (unread === 0) return;
    setBusy(true);
    try {
      const result = await portalApi.markAllNotificationsRead();
      show(`${result.updated} notification${result.updated === 1 ? "" : "s"} marked read.`);
      reload();
      window.dispatchEvent(new Event("issdc:notifications-changed"));
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "Notifications could not be updated.", "error");
    } finally {
      setBusy(false);
    }
  };

  const markRead = async (id: string) => {
    try {
      await portalApi.markNotificationRead(id);
      reload();
      window.dispatchEvent(new Event("issdc:notifications-changed"));
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The notification could not be updated.", "error");
    }
  };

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
        description="Application updates, data approvals, publication decisions and portal notices in one place."
        actions={
          <>
            <button type="button" onClick={markAll} disabled={unread === 0 || busy} className="btn-primary py-2 text-[11.5px] disabled:opacity-50">
              <CheckCheck className="h-3.5 w-3.5" /> {busy ? "Updating…" : "Mark all read"}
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

      {notice && <RecordNotice message={notice} tone={tone} onDismiss={clear} />}
      {error && (
        <InlineNotice tone="warning" className="mb-4">
          {error}{" "}
          <button type="button" onClick={reload} className="underline underline-offset-2">
            Try again
          </button>
        </InlineNotice>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedTabs options={FILTERS} value={filter} onChange={setFilter} />
            <p className="flex items-center gap-1.5 text-[10px] text-slate-500">
              <Filter className="h-3 w-3" /> {visible.length} of {items.length} notifications
            </p>
          </div>

          <div className="mt-3 space-y-2">
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-28 animate-pulse rounded-2xl border border-white/[0.08] bg-white/[0.03]" />
                ))}
              </div>
            ) : visible.length === 0 ? (
              <EmptyState
                icon={<Bell className="h-5 w-5" />}
                title={filter === "Unread" ? "No unread notifications" : "No notifications yet"}
                description={
                  filter === "Unread"
                    ? "You are all caught up. Switch to All to review earlier updates."
                    : "Account updates will appear here as you use the portal."
                }
                action={
                  filter === "Unread" ? (
                    <button type="button" className="btn-ghost py-2 text-[11px]" onClick={() => setFilter("All")}>
                      View all notifications
                    </button>
                  ) : undefined
                }
              />
            ) : (
              visible.map((notification) => {
                const meta = KIND_META[notification.kind] ?? KIND_META.system;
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
                          {notification.unread && (
                            <button
                              type="button"
                              onClick={() => markRead(notification.id)}
                              className="ml-auto text-[9px] text-slate-500 hover:text-slate-300"
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Panel title="Notification sources" description="Where portal alerts come from">
            <div className="space-y-2">
              {(session ? SOURCES_BY_ROLE[session.role] : SOURCES_BY_ROLE.student).map(([label, to]) => (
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
              <Bell className="h-3.5 w-3.5 text-teal-300" /> How notifications work
            </p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-slate-400">
              Alerts are created by portal actions such as applications, data requests and editorial decisions. Read
              state is stored against your account.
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
