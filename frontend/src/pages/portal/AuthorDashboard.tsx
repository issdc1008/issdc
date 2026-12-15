import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileCheck2,
  FilePlus2,
  FileText,
  GitPullRequest,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { AuthorSubmission } from "../../data/portal";
import { portalApi } from "../../lib/portalApi";
import { useApiResource, useNotice } from "../../lib/hooks";
import { useSiteContent } from "../../lib/content";
import { formatDate, ROLE_LABELS } from "../../lib/site";
import { useSession } from "../../lib/useSession";
import { useFocusSection } from "../../lib/useFocusSection";
import {
  Panel,
  PortalPageHeader,
  ProgressBar,
  RecordNotice,
  SessionHint,
  StatCard,
} from "../../components/portal/PortalUI";
import { EmptyState, InlineNotice, StatusPill, statusTone } from "../../components/site/ui";

const REVIEW_STAGES = ["Draft", "Submitted", "Peer review", "Decision", "Published"];

function stageForStatus(status: string): number {
  switch (status) {
    case "Draft":
      return 0;
    case "In review":
    case "Revision requested":
      return 2;
    case "Accepted":
      return 3;
    case "Published":
      return 4;
    default:
      return 0;
  }
}

export function AuthorDashboard() {
  const session = useSession();
  const focus = useFocusSection();
  const { missions } = useSiteContent();
  const { data, loading, error, reload } = useApiResource(() => portalApi.submissions(), [session?.id]);
  const { notice, tone, show, clear } = useNotice();
  const submissions = data ?? [];

  const [selectedId, setSelectedId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    mission: "",
    type: "Research article",
    abstract: "",
  });

  const selected = submissions.find((submission) => submission.id === selectedId) ?? submissions[0];
  const inReview = submissions.filter(
    (item) => item.status === "In review" || item.status === "Revision requested",
  ).length;
  const published = submissions.filter((item) => item.status === "Published").length;
  const accepted = submissions.filter((item) => item.status === "Accepted").length;

  const sorted = useMemo(
    () => [...submissions].sort((a, b) => b.lastUpdate.localeCompare(a.lastUpdate)),
    [submissions],
  );

  const createDraft = async (event: React.FormEvent) => {
    event.preventDefault();
    if (draft.title.trim().length < 10) {
      show("Give the draft a title of at least 10 characters.", "error");
      return;
    }
    setBusy(true);
    try {
      const record = await portalApi.createSubmission({
        title: draft.title.trim(),
        type: draft.type,
        mission: draft.mission || missions[0]?.name || "",
        abstract: draft.abstract.trim(),
      });
      setSelectedId(record.id);
      show(`Draft ${record.id} saved to your author workspace.`);
      setDraft({ title: "", mission: "", type: "Research article", abstract: "" });
      setShowForm(false);
      reload();
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The draft could not be saved.", "error");
    } finally {
      setBusy(false);
    }
  };

  const submitForReview = async (submission: AuthorSubmission) => {
    try {
      await portalApi.updateSubmission(submission.id, { status: "In review" });
      show(`${submission.id} submitted for editorial review.`);
      reload();
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The submission could not be updated.", "error");
    }
  };

  return (
    <div>
      <PortalPageHeader
        eyebrow="Author dashboard"
        title={
          <>
            Your manuscripts,
            <span className="block text-sci-300">from draft to publication.</span>
          </>
        }
        description="Create submissions, follow review stages and track editorial decisions in VIGYAAN."
        actions={
          <>
            <button type="button" onClick={() => setShowForm((value) => !value)} className="btn-primary py-2 text-[11.5px]">
              {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showForm ? "Close form" : "New draft"}
            </button>
            <Link to="/vigyaan" className="btn-ghost py-2 text-[11.5px]">
              VIGYAAN portal
            </Link>
          </>
        }
        aside={<SessionHint signedIn={Boolean(session)} role={session ? ROLE_LABELS[session.role] : "Guest"} />}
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
        <form onSubmit={createDraft} className="mb-4 rounded-2xl border border-sci-400/20 bg-sci-500/[0.06] p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-site text-[13px] font-semibold text-white">Create a draft submission</p>
              <p className="mt-0.5 text-[10px] text-slate-500">The draft is stored in your account and can be submitted for review.</p>
            </div>
            <FilePlus2 className="h-4 w-4 text-sci-300" />
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <label htmlFor="draft-title" className="site-label">
                Working title
              </label>
              <input
                id="draft-title"
                value={draft.title}
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                className="site-input-dark text-[11.5px]"
                placeholder="e.g. A study of lunar regolith…"
              />
            </div>
            <div>
              <label htmlFor="draft-mission" className="site-label">
                Mission
              </label>
              <select
                id="draft-mission"
                value={draft.mission}
                onChange={(event) => setDraft((current) => ({ ...current, mission: event.target.value }))}
                className="site-input-dark text-[11.5px]"
              >
                <option value="" className="bg-navy-900">
                  Select a mission
                </option>
                {missions.map((mission) => (
                  <option key={mission.slug} value={mission.name} className="bg-navy-900">
                    {mission.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="draft-type" className="site-label">
                Type
              </label>
              <select
                id="draft-type"
                value={draft.type}
                onChange={(event) => setDraft((current) => ({ ...current, type: event.target.value }))}
                className="site-input-dark text-[11.5px]"
              >
                {["Research article", "Conference paper", "Technical note"].map((type) => (
                  <option key={type} value={type} className="bg-navy-900">
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="draft-abstract" className="site-label">
                Abstract
              </label>
              <textarea
                id="draft-abstract"
                value={draft.abstract}
                onChange={(event) => setDraft((current) => ({ ...current, abstract: event.target.value }))}
                rows={2}
                className="site-input-dark resize-y text-[11.5px]"
                placeholder="Optional summary of the manuscript…"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button type="submit" disabled={busy} className="btn-teal py-2 text-[11px] disabled:opacity-60">
              <FilePlus2 className="h-3.5 w-3.5" /> {busy ? "Saving…" : "Save draft"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<FileText className="h-4 w-4" />}
          label="Submissions"
          value={String(submissions.length)}
          delta={loading ? "Loading" : "In your account"}
          tone="blue"
        />
        <StatCard icon={<Clock className="h-4 w-4" />} label="In review" value={String(inReview)} delta="Editorial stage" tone="saffron" />
        <StatCard icon={<FileCheck2 className="h-4 w-4" />} label="Accepted" value={String(accepted)} delta="Awaiting publication" tone="teal" />
        <StatCard icon={<BookOpen className="h-4 w-4" />} label="Published" value={String(published)} delta="Public records" tone="teal" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <Panel
          id="section-submissions"
          className={focus === "submissions" ? "ring-2 ring-sci-400/30" : undefined}
          title="Submission tracker"
          description="Select a record to see its review pathway"
          action={
            <Link to="/vigyaan" className="text-[10px] font-semibold text-sci-300 hover:text-white">
              Browse publications
            </Link>
          }
        >
          {submissions.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title="No submissions yet"
              description="Create your first draft above. It will be saved to your author workspace."
              action={
                <button type="button" onClick={() => setShowForm(true)} className="btn-teal py-2 text-[11px]">
                  New draft
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[8.5px] uppercase tracking-[0.13em] text-slate-500">
                    <th className="pb-2 pr-3 font-medium">Manuscript</th>
                    <th className="pb-2 pr-3 font-medium">Mission</th>
                    <th className="pb-2 pr-3 font-medium">Updated</th>
                    <th className="pb-2 pr-3 font-medium">Status</th>
                    <th className="pb-2 text-right font-medium">Open</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((submission) => (
                    <tr
                      key={submission.id}
                      className={`border-b border-white/[0.05] transition-colors last:border-0 ${
                        selected?.id === submission.id ? "bg-sci-500/[0.07]" : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <td className="max-w-[300px] py-2.5 pr-3">
                        <p className="truncate text-[11px] font-semibold text-slate-200">{submission.title}</p>
                        <p className="mt-0.5 font-mono text-[8.5px] text-slate-600">
                          {submission.id} · {submission.type}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3 text-[10px] text-slate-400">{submission.mission || "—"}</td>
                      <td className="py-2.5 pr-3 font-mono text-[9px] text-slate-500">{formatDate(submission.lastUpdate)}</td>
                      <td className="py-2.5 pr-3">
                        <StatusPill tone={statusTone(submission.status)}>{submission.status}</StatusPill>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedId(submission.id)}
                          className="rounded-lg border border-white/10 px-2 py-1 text-[9px] text-slate-400 hover:border-sci-400/30 hover:text-white"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <div className="space-y-4">
          {selected && (
            <Panel
              title="Review pathway"
              description={selected.id}
              action={<StatusPill tone={statusTone(selected.status)}>{selected.status}</StatusPill>}
            >
              <p className="text-[11px] font-semibold leading-snug text-white">{selected.title}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[9px] text-slate-500">
                <span>{selected.mission || "Mission not set"}</span>
                <span className="h-3 w-px bg-white/10" />
                <span>
                  {selected.reviewers} reviewer{selected.reviewers === 1 ? "" : "s"}
                </span>
              </div>
              {selected.abstract && (
                <p className="mt-2 line-clamp-4 text-[10px] leading-relaxed text-slate-400">{selected.abstract}</p>
              )}
              <div className="mt-4">
                <ProgressBar
                  value={Math.round((stageForStatus(selected.status) / (REVIEW_STAGES.length - 1)) * 100)}
                  label="Workflow position"
                />
              </div>
              <div className="mt-4 space-y-2">
                {REVIEW_STAGES.map((stage, index) => {
                  const current = stageForStatus(selected.status);
                  const done = index <= current && stage !== "Draft";
                  const isCurrent = index === current;
                  return (
                    <div key={stage} className="flex items-center gap-2.5">
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                          done
                            ? "border-teal-400/30 bg-teal-400/15 text-teal-200"
                            : isCurrent
                              ? "border-sci-400/40 bg-sci-500/20 text-sci-100"
                              : "border-white/10 bg-white/[0.03] text-slate-600"
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-3 w-3" /> : <span className="font-mono text-[8px]">{index + 1}</span>}
                      </span>
                      <span className={`text-[10.5px] ${done || isCurrent ? "text-slate-200" : "text-slate-600"}`}>
                        {stage}
                      </span>
                      {isCurrent && (
                        <StatusPill tone="info" className="ml-auto">
                          Current
                        </StatusPill>
                      )}
                    </div>
                  );
                })}
              </div>
              {selected.status === "Draft" || selected.status === "Revision requested" ? (
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => submitForReview(selected)}
                    className="btn-primary flex-1 py-2 text-[10.5px]"
                  >
                    <Send className="h-3 w-3" /> Submit for review
                  </button>
                </div>
              ) : (
                <p className="mt-4 text-[9px] leading-relaxed text-slate-600">
                  Editorial status is managed by the VIGYAAN review team. You will receive a notification when a
                  decision is recorded.
                </p>
              )}
            </Panel>
          )}

          <Panel title="Editorial checklist" description="Preparation steps before submission">
            {[
              ["Mission and instrument identified", true],
              ["Data products and versions noted", true],
              ["Usage and acknowledgement checked", true],
              ["Figures and captions prepared", false],
              ["Reviewer suggestions ready", false],
            ].map(([label, done]) => (
              <div key={label as string} className="flex items-center gap-2 py-1.5 text-[10.5px]">
                <span
                  className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                    done ? "border-teal-400/30 bg-teal-400/15 text-teal-200" : "border-white/15 text-slate-600"
                  }`}
                >
                  {done && <CheckCircle2 className="h-2.5 w-2.5" />}
                </span>
                <span className={done ? "text-slate-300" : "text-slate-500"}>{label}</span>
              </div>
            ))}
          </Panel>

          <div className="rounded-2xl border border-sci-400/15 bg-sci-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-sci-300" /> Connect to the archive
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
              Use VIGYAAN to browse mission-linked records and official documents before preparing a manuscript.
            </p>
            <div className="mt-2.5 flex gap-2">
              <Link to="/vigyaan" className="btn-ghost py-1.5 text-[10px]">
                VIGYAAN
              </Link>
              <Link to="/documents" className="btn-ghost py-1.5 text-[10px]">
                Documents
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          { icon: FileText, title: "Prepare metadata", body: "Mission, instrument and dataset links." },
          { icon: GitPullRequest, title: "Follow review", body: "Stage-by-stage status and decisions." },
          { icon: FileCheck2, title: "Publish and link", body: "A stable record connected to the archive." },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <Icon className="h-4 w-4 text-sci-300" />
              <p className="mt-2 text-[11px] font-semibold text-white">{item.title}</p>
              <p className="mt-0.5 text-[9.5px] text-slate-500">{item.body}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[10px] text-slate-500">
        <span>Submissions are stored in the ISSDC database and visible only to you and the review team.</span>
        <Link to="/portal/applications" className="flex items-center gap-1 text-sci-300 hover:text-white">
          Application tracking <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
