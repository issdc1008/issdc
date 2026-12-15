import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileSearch,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { PortalApplication } from "../../data/portal";
import { portalApi } from "../../lib/portalApi";
import { useApiResource, useNotice } from "../../lib/hooks";
import { useSiteContent } from "../../lib/content";
import { formatDate } from "../../lib/site";
import { useSession } from "../../lib/useSession";
import { Panel, PortalPageHeader, RecordNotice } from "../../components/portal/PortalUI";
import { EmptyState, InlineNotice, StatusPill, statusTone } from "../../components/site/ui";
import { cn } from "../../lib/utils";

export function ApplicationsPage() {
  const session = useSession();
  const [params, setParams] = useSearchParams();
  const { learningPaths } = useSiteContent();
  const { data, loading, error, reload } = useApiResource(() => portalApi.applications(), [session?.id]);
  const { notice, tone, show, clear } = useNotice();
  const applications: PortalApplication[] = data ?? [];

  const [query, setQuery] = useState(params.get("id") ?? "");
  const [selectedId, setSelectedId] = useState(params.get("id") ?? "");
  const [trackError, setTrackError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ programme: "" });

  const selected =
    applications.find((item) => item.id === selectedId) ??
    applications.find((item) => item.id === params.get("id")) ??
    applications[0];

  const track = (event: React.FormEvent) => {
    event.preventDefault();
    const value = query.trim().toUpperCase();
    if (!value) {
      setTrackError("");
      setSelectedId(applications[0]?.id ?? "");
      setParams({});
      return;
    }
    const found = applications.find((item) => item.id === value);
    if (!found) {
      setTrackError(`No application on your account matches “${query.trim()}”.`);
      setSelectedId("");
      return;
    }
    setTrackError("");
    setSelectedId(found.id);
    setParams({ id: found.id });
  };

  const choose = (id: string) => {
    setQuery(id);
    setSelectedId(id);
    setTrackError("");
    setParams({ id });
  };

  const startApplication = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.programme.trim().length < 3) {
      show("Enter the programme or purpose of the application.", "error");
      return;
    }
    setBusy(true);
    try {
      const record = await portalApi.createApplication(form.programme.trim());
      show(`Application ${record.id} submitted.`);
      setForm({ programme: "" });
      setShowForm(false);
      setSelectedId(record.id);
      setQuery(record.id);
      setParams({ id: record.id });
      reload();
      window.dispatchEvent(new Event("issdc:notifications-changed"));
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The application could not be submitted.", "error");
    } finally {
      setBusy(false);
    }
  };

  const adminUpdate = async (application: PortalApplication, body: { status?: string; stageIndex?: number }) => {
    try {
      await portalApi.updateApplication(application.id, body);
      show(`${application.id} updated.`);
      reload();
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The application could not be updated.", "error");
    }
  };

  const canApply = session && ["student", "author", "scientist"].includes(session.role);
  const isAdmin = session?.role === "admin";

  return (
    <div>
      <PortalPageHeader
        eyebrow="Application tracking"
        title={
          <>
            Follow every stage,
            <span className="block text-sci-300">from submission to onboarding.</span>
          </>
        }
        description="Look up an application by its tracking ID and follow the stage-by-stage timeline."
        actions={
          <>
            {canApply && (
              <button type="button" onClick={() => setShowForm((value) => !value)} className="btn-teal py-2 text-[11.5px]">
                {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {showForm ? "Close form" : "Start application"}
              </button>
            )}
            <Link to="/portal/notifications" className="btn-ghost py-2 text-[11.5px]">
              Notification centre
            </Link>
          </>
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

      {showForm && (
        <form onSubmit={startApplication} className="mb-4 rounded-2xl border border-teal-400/20 bg-teal-500/[0.06] p-4">
          <p className="font-site text-[13px] font-semibold text-white">Start a new application</p>
          <p className="mt-0.5 text-[10px] text-slate-500">
            The application is stored in your account and starts at the submitted stage.
          </p>
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <div className="flex-1">
              <label htmlFor="application-programme" className="site-label">
                Programme or purpose
              </label>
              <input
                id="application-programme"
                list="programme-options"
                value={form.programme}
                onChange={(event) => setForm({ programme: event.target.value })}
                className="site-input-dark text-[11.5px]"
                placeholder="e.g. GYAAN student research internship"
              />
              <datalist id="programme-options">
                {learningPaths.map((path) => (
                  <option key={path.id} value={path.title} />
                ))}
                <option value="VIGYAAN author registration" />
                <option value="Scientist collaboration access" />
              </datalist>
            </div>
            <button type="submit" disabled={busy} className="btn-teal self-end py-2.5 text-[11px] disabled:opacity-60">
              <Plus className="h-3 w-3" /> {busy ? "Submitting…" : "Submit application"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-4">
          <div className="site-panel p-4 sm:p-5">
            <form onSubmit={track} className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <FileSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setTrackError("");
                  }}
                  className="site-input-dark pl-9 font-mono text-[11.5px] uppercase"
                  placeholder="Enter your application ID"
                  aria-label="Application tracking ID"
                  spellCheck={false}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setTrackError("");
                      setSelectedId(applications[0]?.id ?? "");
                      setParams({});
                    }}
                    className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-slate-500 hover:bg-white/10 hover:text-white"
                    aria-label="Clear tracking ID"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <button type="submit" className="btn-primary shrink-0 py-2.5 text-[11.5px]">
                <Search className="h-3.5 w-3.5" /> Track
              </button>
            </form>
            {trackError && <p className="mt-2 text-[10px] text-rose-300">{trackError}</p>}
            <p className="mt-2 text-[9.5px] text-slate-600">
              IDs are assigned when an application is submitted and shown in your confirmation notification.
            </p>
          </div>

          {selected ? (
            <div className="site-panel overflow-hidden">
              <div className="border-b border-white/[0.08] p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone="info">{selected.role}</StatusPill>
                      <StatusPill tone={statusTone(selected.status)}>{selected.status}</StatusPill>
                    </div>
                    <h2 className="mt-2 font-site text-[17px] font-semibold text-white">{selected.programme}</h2>
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-sci-200">
                      {selected.id} · submitted {formatDate(selected.submitted)}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border border-sci-400/20 bg-sci-500/10">
                    <span className="font-site text-[17px] font-bold leading-none text-sci-200">
                      {selected.stageIndex + 1}
                    </span>
                    <span className="mt-1 text-[9px] text-slate-500">/{selected.stages.length}</span>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="metric-track">
                    <div
                      className="metric-fill"
                      style={{ width: `${((selected.stageIndex + 1) / Math.max(1, selected.stages.length)) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[9px] text-slate-500">
                    Stage {selected.stageIndex + 1} of {selected.stages.length} ·{" "}
                    {selected.stages[selected.stageIndex]?.label}
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                <ol className="space-y-0">
                  {selected.stages.map((stage, index) => (
                    <li key={stage.label} className="flex gap-3.5">
                      <div className="flex flex-col items-center">
                        <span
                          className={cn(
                            "grid h-8 w-8 shrink-0 place-items-center rounded-full border",
                            stage.state === "complete"
                              ? "border-teal-400/30 bg-teal-400/15 text-teal-200"
                              : stage.state === "current"
                                ? "border-sci-400/45 bg-sci-500/20 text-sci-100"
                                : "border-white/10 bg-white/[0.03] text-slate-600",
                          )}
                        >
                          {stage.state === "complete" ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : stage.state === "current" ? (
                            <Clock className="h-3.5 w-3.5" />
                          ) : (
                            <span className="font-mono text-[9px]">{index + 1}</span>
                          )}
                        </span>
                        {index < selected.stages.length - 1 && (
                          <span
                            className={cn(
                              "my-1 w-px flex-1",
                              stage.state === "complete" ? "bg-teal-400/25" : "bg-white/10",
                            )}
                          />
                        )}
                      </div>
                      <div className={index < selected.stages.length - 1 ? "pb-5" : ""}>
                        <div className="flex flex-wrap items-center gap-2">
                          <p
                            className={cn(
                              "text-[12px] font-semibold",
                              stage.state === "upcoming" ? "text-slate-500" : "text-slate-100",
                            )}
                          >
                            {stage.label}
                          </p>
                          {stage.state === "current" && <StatusPill tone="info">Current stage</StatusPill>}
                          {stage.state === "complete" && <StatusPill tone="success">Complete</StatusPill>}
                        </div>
                        <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{stage.detail}</p>
                        <p className="mt-1 flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-600">
                          <CalendarDays className="h-2.5 w-2.5" /> {stage.date}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                {isAdmin && (
                  <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-white/[0.07] pt-4">
                    <div>
                      <label htmlFor="admin-status" className="site-label">
                        Status
                      </label>
                      <select
                        id="admin-status"
                        value={selected.status}
                        onChange={(event) => adminUpdate(selected, { status: event.target.value })}
                        className="site-input-dark text-[11px]"
                      >
                        {["Submitted", "Under review", "Action required", "Shortlisted", "Approved", "Rejected", "Completed"].map(
                          (status) => (
                            <option key={status} value={status} className="bg-navy-900">
                              {status}
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="admin-stage" className="site-label">
                        Stage
                      </label>
                      <select
                        id="admin-stage"
                        value={selected.stageIndex}
                        onChange={(event) => adminUpdate(selected, { stageIndex: Number(event.target.value) })}
                        className="site-input-dark text-[11px]"
                      >
                        {selected.stages.map((stage, index) => (
                          <option key={stage.label} value={index} className="bg-navy-900">
                            {index + 1}. {stage.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Link to="/contact" className="ml-auto text-[10px] text-slate-500 hover:text-slate-300">
                      Need help? →
                    </Link>
                  </div>
                )}

                {!isAdmin && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
                    <Link to="/contact" className="btn-ghost py-2 text-[11px]">
                      <UserRound className="h-3 w-3" /> Contact the programme office
                    </Link>
                    <Link to="/documents" className="btn-ghost py-2 text-[11px]">
                      <FileSearch className="h-3 w-3" /> Supporting documents
                    </Link>
                    <span className="ml-auto text-[9px] text-slate-600">Updates are managed by ISSDC staff.</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
              <Search className="mx-auto h-7 w-7 text-slate-600" />
              <p className="mt-3 font-site text-[15px] font-semibold text-white">
                {loading ? "Loading applications…" : "No application selected"}
              </p>
              <p className="mx-auto mt-1 max-w-md text-[11px] leading-relaxed text-slate-500">
                {trackError
                  ? "Check the tracking ID and try again."
                  : canApply
                    ? "Start an application or select one of your records to see its timeline."
                    : "Use the tracking field to look up a record."}
              </p>
              {canApply && !showForm && (
                <button type="button" onClick={() => setShowForm(true)} className="btn-teal mt-4 py-2 text-[11px]">
                  Start an application
                </button>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Panel title="Your applications" description={`${applications.length} record${applications.length === 1 ? "" : "s"}`}>
            {applications.length === 0 ? (
              <EmptyState
                icon={<FileSearch className="h-5 w-5" />}
                title="No applications"
                description="Applications you submit will be listed here."
              />
            ) : (
              <div className="space-y-2">
                {applications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => choose(item.id)}
                    className={cn(
                      "w-full rounded-xl border p-3 text-left transition-colors",
                      selected?.id === item.id
                        ? "border-sci-400/30 bg-sci-500/[0.09]"
                        : "border-white/[0.07] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9px] font-semibold text-sci-200">{item.id}</span>
                      <StatusPill tone={statusTone(item.status)}>{item.status}</StatusPill>
                    </div>
                    <p className="mt-1 text-[10.5px] font-semibold leading-snug text-slate-200">{item.programme}</p>
                    <p className="mt-0.5 text-[9px] text-slate-500">
                      {item.role} · submitted {formatDate(item.submitted)}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="What the stages mean" description="General guidance">
            <div className="space-y-2.5">
              {[
                ["Submitted", "The form and supporting details were received."],
                ["Review", "Eligibility, metadata or scientific scope is checked."],
                ["Matching / approval", "A mentor, editor or data access decision is made."],
                ["Onboarding", "Offers, access and joining instructions are issued."],
              ].map(([label, body]) => (
                <div key={label}>
                  <p className="text-[10px] font-semibold text-slate-200">{label}</p>
                  <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-500">{body}</p>
                </div>
              ))}
            </div>
            <InlineNotice tone="warning" className="mt-3">
              Timelines and decisions are managed by the relevant ISSDC/ISRO programme office.
            </InlineNotice>
          </Panel>

          <div className="rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-teal-300" /> Explore the programmes
            </p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-slate-400">
              GYAAN explains learning pathways, while VIGYAAN covers the publication workflow.
            </p>
            <div className="mt-2.5 flex gap-2">
              <Link to="/gyaan" className="btn-ghost py-1.5 text-[10px]">
                GYAAN
              </Link>
              <Link to="/vigyaan" className="btn-ghost py-1.5 text-[10px]">
                VIGYAAN
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-[9.5px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-300" />
            Application records are stored on the server and visible only to you and ISSDC staff.
            <Link to="/portal/notifications" className="ml-auto shrink-0 text-sci-300 hover:text-white">
              Alerts <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
