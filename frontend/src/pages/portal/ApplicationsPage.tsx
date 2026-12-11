import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileSearch,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { APPLICATIONS, findApplication, TRACKING_IDS, type DemoApplication } from "../../data/portal";
import { formatDate } from "../../lib/site";
import { DemoBanner, Panel, PortalPageHeader } from "../../components/portal/PortalUI";
import { InlineNotice, StatusPill, statusTone } from "../../components/site/ui";
import { cn } from "../../lib/utils";

export function ApplicationsPage() {
  const [params, setParams] = useSearchParams();
  const initialId = params.get("id") ?? APPLICATIONS[0]?.id ?? "";
  const [query, setQuery] = useState(initialId);
  const [error, setError] = useState("");
  const [application, setApplication] = useState<DemoApplication | undefined>(() => findApplication(initialId));

  useEffect(() => {
    const id = params.get("id");
    if (id) {
      setQuery(id);
      setApplication(findApplication(id));
      setError("");
    }
  }, [params]);

  const track = (event: React.FormEvent) => {
    event.preventDefault();
    const found = findApplication(query);
    if (!found) {
      setApplication(undefined);
      setError(`No demo application matches “${query.trim()}”. Try one of the IDs listed below.`);
      return;
    }
    setError("");
    setApplication(found);
    setParams({ id: found.id });
  };

  const choose = (id: string) => {
    setQuery(id);
    setApplication(findApplication(id));
    setError("");
    setParams({ id });
  };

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
        description="Look up a demo application, internship request or collaboration proposal by its tracking ID."
        actions={
          <>
            <Link to="/gyaan" className="btn-ghost py-2 text-[11.5px]">
              GYAAN programmes
            </Link>
            <Link to="/portal/notifications" className="btn-ghost py-2 text-[11.5px]">
              Notification centre
            </Link>
          </>
        }
      />

      <DemoBanner>
        Tracking records are mock data. There is no application backend, and no real submission can be looked up here.
      </DemoBanner>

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
                    setError("");
                  }}
                  className="site-input-dark pl-9 font-mono text-[11.5px] uppercase"
                  placeholder="Enter application ID, e.g. ISSDC-2026-0142"
                  aria-label="Application tracking ID"
                  spellCheck={false}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setApplication(undefined);
                      setError("");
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
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[9px] text-slate-600">Try a demo ID:</span>
              {TRACKING_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => choose(id)}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[8.5px] text-slate-400 hover:border-sci-400/30 hover:text-sci-200"
                >
                  {id}
                </button>
              ))}
            </div>
            {error && <p className="mt-2 text-[10px] text-rose-300">{error}</p>}
          </div>

          {application ? (
            <div className="site-panel overflow-hidden">
              <div className="border-b border-white/[0.08] p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone="info">{application.role}</StatusPill>
                      <StatusPill tone={statusTone(application.status)}>{application.status}</StatusPill>
                    </div>
                    <h2 className="mt-2 font-site text-[17px] font-semibold text-white">{application.programme}</h2>
                    <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-sci-200">
                      {application.id} · submitted {formatDate(application.submitted)}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-sci-400/20 bg-sci-500/10">
                    <span className="font-site text-[17px] font-bold text-sci-200">{application.stageIndex + 1}</span>
                    <span className="mt-3 text-[9px] text-slate-500">/{application.stages.length}</span>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="metric-track">
                    <div
                      className="metric-fill"
                      style={{ width: `${((application.stageIndex + 1) / application.stages.length) * 100}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[9px] text-slate-500">
                    Stage {application.stageIndex + 1} of {application.stages.length} · {application.stages[application.stageIndex]?.label}
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                <ol className="space-y-0">
                  {application.stages.map((stage, index) => (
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
                        {index < application.stages.length - 1 && (
                          <span
                            className={cn(
                              "my-1 w-px flex-1",
                              stage.state === "complete" ? "bg-teal-400/25" : "bg-white/10",
                            )}
                          />
                        )}
                      </div>
                      <div className={index < application.stages.length - 1 ? "pb-5" : ""}>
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

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-4">
                  <button type="button" className="btn-primary py-2 text-[11px]">
                    <UserRound className="h-3 w-3" /> Update profile
                  </button>
                  <button type="button" className="btn-ghost py-2 text-[11px]">
                    <FileSearch className="h-3 w-3" /> Upload document
                  </button>
                  <Link to="/contact" className="ml-auto text-[10px] text-slate-500 hover:text-slate-300">
                    Need help? →
                  </Link>
                </div>
                <p className="mt-2 text-[9px] text-slate-600">
                  Actions are illustrative. Uploaded files are neither accepted nor stored.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
              <Search className="mx-auto h-7 w-7 text-slate-600" />
              <p className="mt-3 font-site text-[15px] font-semibold text-white">Track an application</p>
              <p className="mx-auto mt-1 max-w-md text-[11px] leading-relaxed text-slate-500">
                Enter a demo tracking ID above or pick one of the sample records to see the stage-by-stage timeline.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Panel title="Demo applications" description="Choose a record to inspect">
            <div className="space-y-2">
              {APPLICATIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => choose(item.id)}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left transition-colors",
                    application?.id === item.id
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
          </Panel>

          <Panel title="What the stages mean" description="General concept guidance">
            <div className="space-y-2.5">
              {[
                ["Submitted", "The form and documents were received."],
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
              Real timelines and decisions are managed by the relevant ISSDC/ISRO programme office.
            </InlineNotice>
          </Panel>

          <div className="rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-teal-300" /> Start a new application
            </p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-slate-400">
              Explore GYAAN and VIGYAAN to understand the programmes behind these demo records.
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
            IDs are fictional and generated for the interface demonstration.
            <Link to="/portal/notifications" className="ml-auto shrink-0 text-sci-300 hover:text-white">
              Alerts <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
