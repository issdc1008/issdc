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
  Pencil,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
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
import { cn } from "../../lib/utils";

const REVIEW_STAGES = ["Draft", "Submitted", "Peer review", "Decision", "Published"];
const SUBMISSION_TYPES = ["Research paper", "Conference paper", "Technical note"] as const;
const EDITABLE_STATUSES = new Set(["Draft", "Revision requested"]);
const GENERAL_MISSION = "General / multiple missions";

const EMPTY_DRAFT = {
  title: "",
  mission: "",
  type: "Research paper",
  abstract: "",
};

function stageForStatus(status: string): number {
  switch (status) {
    case "Draft":
      return 0;
    case "In review":
      return 2;
    case "Revision requested":
    case "Accepted":
    case "Rejected":
      return 3;
    case "Published":
      return 4;
    default:
      return 0;
  }
}

function normaliseType(type: string): string {
  return type === "Research article" ? "Research paper" : type;
}

function isEditable(status: string): boolean {
  return EDITABLE_STATUSES.has(status);
}

export function AuthorDashboard() {
  const session = useSession();
  const focus = useFocusSection();
  const { missions } = useSiteContent();
  const { data, loading, error, reload } = useApiResource(() => portalApi.submissions(), [session?.id]);
  const { notice, tone, show, clear } = useNotice();
  const submissions = useMemo(() => data ?? [], [data]);

  const [selectedId, setSelectedId] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const formRef = useRef<HTMLFormElement>(null);

  const sorted = useMemo(
    () => [...submissions].sort((a, b) => b.lastUpdate.localeCompare(a.lastUpdate)),
    [submissions],
  );
  const selected = submissions.find((submission) => submission.id === selectedId) ?? sorted[0];

  const inReview = submissions.filter((item) => item.status === "In review").length;
  const revisionRequested = submissions.filter((item) => item.status === "Revision requested").length;
  const published = submissions.filter((item) => item.status === "Published").length;
  const drafts = submissions.filter((item) => item.status === "Draft").length;

  const missionOptions = useMemo(() => {
    const names = missions.map((mission) => mission.name);
    const existing = submissions.map((submission) => submission.mission).filter(Boolean);
    return Array.from(new Set([...names, GENERAL_MISSION, ...existing]));
  }, [missions, submissions]);

  const checklist = selected
    ? [
        {
          label: "Working title (10+ characters)",
          done: selected.title.trim().length >= 10,
        },
        {
          label: "Mission linked",
          done: Boolean(selected.mission.trim()),
        },
        {
          label: "Abstract ready (40+ characters)",
          done: (selected.abstract ?? "").trim().length >= 40,
        },
        {
          label: "Saved in your workspace",
          done: true,
        },
        {
          label: "Submitted for editorial review",
          done: selected.status !== "Draft",
        },
      ]
    : [];
  const readyCount = checklist.filter((item) => item.done).length;
  const readyToSubmit = Boolean(
    selected &&
      selected.title.trim().length >= 10 &&
      selected.mission.trim() &&
      (selected.abstract ?? "").trim().length >= 40,
  );

  const openCreate = () => {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setFormOpen(true);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("draft-title")?.focus({ preventScroll: true });
    }, 60);
  };

  const openEdit = (submission: AuthorSubmission) => {
    setEditingId(submission.id);
    setDraft({
      title: submission.title,
      mission: submission.mission,
      type: normaliseType(submission.type),
      abstract: submission.abstract ?? "",
    });
    setFormOpen(true);
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("draft-title")?.focus({ preventScroll: true });
    }, 60);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
  };

  const saveDraft = async (event: React.FormEvent) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (title.length < 10) {
      show("Give the manuscript a title of at least 10 characters.", "error");
      return;
    }
    if (draft.abstract.length > 5000) {
      show("Keep the abstract under 5,000 characters.", "error");
      return;
    }
    setBusy(true);
    try {
      if (editingId) {
        const record = await portalApi.updateSubmission(editingId, {
          title,
          type: draft.type,
          mission: draft.mission.trim(),
          abstract: draft.abstract.trim(),
        });
        setSelectedId(record.id);
        show(`${record.id} updated.`);
      } else {
        const record = await portalApi.createSubmission({
          title,
          type: draft.type,
          mission: draft.mission.trim(),
          abstract: draft.abstract.trim(),
        });
        setSelectedId(record.id);
        show(`Draft ${record.id} saved to your author workspace.`);
        window.dispatchEvent(new Event("issdc:notifications-changed"));
      }
      closeForm();
      reload();
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The draft could not be saved.", "error");
    } finally {
      setBusy(false);
    }
  };

  const submitForReview = async (submission: AuthorSubmission) => {
    if (submittingId) return;
    if (submission.title.trim().length < 10) {
      show("Update the manuscript title to at least 10 characters before submitting.", "error");
      return;
    }
    if (!submission.mission.trim()) {
      show("Select the mission this manuscript relates to before submitting.", "error");
      return;
    }
    if ((submission.abstract ?? "").trim().length < 40) {
      show("Add an abstract of at least 40 characters before submitting for review.", "error");
      return;
    }
    setSubmittingId(submission.id);
    try {
      await portalApi.updateSubmission(submission.id, { status: "In review" });
      setSelectedId(submission.id);
      if (editingId === submission.id) closeForm();
      show(`${submission.id} submitted for editorial review.`);
      reload();
      window.dispatchEvent(new Event("issdc:notifications-changed"));
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The submission could not be updated.", "error");
    } finally {
      setSubmittingId(null);
    }
  };

  const currentStage = selected ? stageForStatus(selected.status) : 0;
  const rejected = selected?.status === "Rejected";
  const publishedLive = selected?.status === "Published";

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
            <button type="button" onClick={() => (formOpen ? closeForm() : openCreate())} className="btn-primary py-2 text-[11.5px]">
              {formOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {formOpen ? "Close form" : "New draft"}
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

      {formOpen && (
        <form
          ref={formRef}
          onSubmit={saveDraft}
          className="mb-4 scroll-mt-20 rounded-2xl border border-sci-400/20 bg-sci-500/[0.06] p-4 sm:p-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-site text-[13px] font-semibold text-white">
                {editingId ? `Edit ${editingId}` : "Create a draft submission"}
              </p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
                {editingId
                  ? "Update the manuscript details. Changes are saved to your author workspace."
                  : "Save a draft now and refine the details before submitting it for editorial review."}
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close draft form"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <label htmlFor="draft-title" className="site-label">
                Working title *
              </label>
              <input
                id="draft-title"
                value={draft.title}
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                className="site-input-dark text-[11.5px]"
                placeholder="e.g. A study of lunar regolith…"
                maxLength={400}
                required
              />
              <p className="mt-1 text-[9px] text-slate-600">At least 10 characters. {draft.title.trim().length}/400</p>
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
                {missionOptions.map((option) => (
                  <option key={option} value={option} className="bg-navy-900">
                    {option}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[9px] text-slate-600">Required before submitting for review.</p>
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
                {SUBMISSION_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-navy-900">
                    {type}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[9px] text-slate-600">Matches the types used in the public catalogue.</p>
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="draft-abstract" className="site-label">
                Abstract
              </label>
              <textarea
                id="draft-abstract"
                value={draft.abstract}
                onChange={(event) => setDraft((current) => ({ ...current, abstract: event.target.value }))}
                rows={3}
                maxLength={5000}
                className="site-input-dark resize-y text-[11.5px]"
                placeholder="Summarise the question, data products and findings…"
              />
              <p className="mt-1 flex items-center justify-between gap-2 text-[9px] text-slate-600">
                <span>At least 40 characters are needed before submitting for review.</span>
                <span className="font-mono">{draft.abstract.trim().length}/5000</span>
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
            <button type="button" onClick={closeForm} className="btn-ghost py-2 text-[11px]">
              Cancel
            </button>
            <button type="submit" disabled={busy} className="btn-teal py-2 text-[11px] disabled:opacity-60">
              <FilePlus2 className="h-3.5 w-3.5" />
              {busy ? "Saving…" : editingId ? "Save changes" : "Save draft"}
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
        <StatCard
          icon={<Pencil className="h-4 w-4" />}
          label="Drafts"
          value={String(drafts)}
          delta="Ready to edit"
          tone="saffron"
        />
        <StatCard
          icon={<Clock className="h-4 w-4" />}
          label="In review"
          value={String(inReview + revisionRequested)}
          delta={revisionRequested > 0 ? `${revisionRequested} revision requested` : "Editorial stage"}
          tone="saffron"
        />
        <StatCard
          icon={<BookOpen className="h-4 w-4" />}
          label="Published"
          value={String(published)}
          delta="Public records"
          tone="teal"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <Panel
          id="section-submissions"
          className={cn("min-w-0", focus === "submissions" && "ring-2 ring-sci-400/30")}
          title="Submission tracker"
          description="Select a record to see its review pathway"
          action={
            <Link to="/vigyaan" className="text-[10px] font-semibold text-sci-300 hover:text-white">
              Browse publications
            </Link>
          }
        >
          {loading && submissions.length === 0 ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-xl border border-white/[0.08] bg-white/[0.03]" />
              ))}
            </div>
          ) : submissions.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-5 w-5" />}
              title="No submissions yet"
              description="Create your first draft. It is saved to your author workspace and can be edited until you submit it for review."
              action={
                <button type="button" onClick={openCreate} className="btn-teal py-2 text-[11px]">
                  <Plus className="h-3.5 w-3.5" /> New draft
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] table-fixed border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[8.5px] uppercase tracking-[0.13em] text-slate-500">
                    <th className="w-[35%] pb-2 pr-3 font-medium">Manuscript</th>
                    <th className="w-[18%] pb-2 pr-3 font-medium">Mission</th>
                    <th className="w-[15%] pb-2 pr-3 font-medium">Updated</th>
                    <th className="w-[22%] pb-2 pr-3 font-medium">Status</th>
                    <th className="w-[10%] pb-2 text-right font-medium">Open</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((submission) => (
                    <tr
                      key={submission.id}
                      className={cn(
                        "border-b border-white/[0.05] transition-colors last:border-0",
                        selected?.id === submission.id ? "bg-sci-500/[0.07]" : "hover:bg-white/[0.03]",
                      )}
                    >
                      <td className="min-w-0 py-2.5 pr-3">
                        <p className="truncate text-[11px] font-semibold text-slate-200">{submission.title}</p>
                        <p className="mt-0.5 truncate font-mono text-[8.5px] text-slate-600">
                          {submission.id} · {submission.type}
                        </p>
                      </td>
                      <td className="min-w-0 py-2.5 pr-3">
                        <p className="truncate text-[10px] text-slate-400">{submission.mission || "Not linked"}</p>
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-[8.5px] text-slate-500">{formatDate(submission.lastUpdate)}</td>
                      <td className="py-2.5 pr-3">
                        <StatusPill
                          tone={statusTone(submission.status)}
                          className="whitespace-nowrap px-2 py-0.5 text-[8px] tracking-[0.04em]"
                        >
                          {submission.status}
                        </StatusPill>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedId(submission.id)}
                          className={cn(
                            "rounded-lg border px-2 py-1 text-[9px] transition-colors",
                            selected?.id === submission.id
                              ? "border-sci-400/30 text-sci-200"
                              : "border-white/10 text-slate-400 hover:border-sci-400/30 hover:text-white",
                          )}
                          aria-pressed={selected?.id === submission.id}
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

        <div className="min-w-0 space-y-4">
          {selected && (
            <Panel
              className="min-w-0"
              title="Review pathway"
              description={selected.id}
              action={<StatusPill tone={statusTone(selected.status)}>{selected.status}</StatusPill>}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-semibold leading-snug text-white">{selected.title}</p>
                {isEditable(selected.status) && (
                  <button
                    type="button"
                    onClick={() => openEdit(selected)}
                    className="flex shrink-0 items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[9px] text-slate-300 transition-colors hover:border-sci-400/30 hover:text-white"
                  >
                    <Pencil className="h-2.5 w-2.5" /> Edit
                  </button>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[9px] text-slate-500">
                <span>{selected.type}</span>
                <span className="h-3 w-px bg-white/10" />
                <span>{selected.mission || "Mission not set"}</span>
                <span className="h-3 w-px bg-white/10" />
                <span>
                  {selected.reviewers} reviewer{selected.reviewers === 1 ? "" : "s"}
                </span>
              </div>
              <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-slate-600">
                Started {formatDate(selected.submitted)} · Updated {formatDate(selected.lastUpdate)}
              </p>
              {selected.abstract ? (
                <p className="mt-2 text-[10px] leading-relaxed text-slate-400">{selected.abstract}</p>
              ) : (
                <p className="mt-2 text-[10px] italic leading-relaxed text-slate-600">No abstract added yet.</p>
              )}
              <div className="mt-4">
                <ProgressBar
                  value={Math.round((currentStage / (REVIEW_STAGES.length - 1)) * 100)}
                  label="Workflow position"
                />
              </div>
              <div className="mt-4 space-y-2">
                {REVIEW_STAGES.map((stage, index) => {
                  const isCurrent = index === currentStage;
                  const done = index < currentStage || (publishedLive && isCurrent);
                  const currentDanger = rejected && isCurrent;
                  return (
                    <div key={stage} className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                          currentDanger
                            ? "border-rose-400/40 bg-rose-400/15 text-rose-200"
                            : done
                              ? "border-teal-400/30 bg-teal-400/15 text-teal-200"
                              : isCurrent
                                ? "border-sci-400/40 bg-sci-500/20 text-sci-100"
                                : "border-white/10 bg-white/[0.03] text-slate-600",
                        )}
                      >
                        {done ? <CheckCircle2 className="h-3 w-3" /> : <span className="font-mono text-[8px]">{index + 1}</span>}
                      </span>
                      <span
                        className={cn(
                          "text-[10.5px]",
                          currentDanger
                            ? "font-semibold text-rose-200"
                            : done || isCurrent
                              ? "text-slate-200"
                              : "text-slate-600",
                        )}
                      >
                        {stage}
                      </span>
                      {isCurrent && !publishedLive && (
                        <StatusPill tone={rejected ? "danger" : "info"} className="ml-auto">
                          {rejected ? "Not accepted" : "Current"}
                        </StatusPill>
                      )}
                    </div>
                  );
                })}
              </div>

              {isEditable(selected.status) ? (
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    onClick={() => submitForReview(selected)}
                    disabled={submittingId === selected.id || !readyToSubmit}
                    className="btn-primary w-full py-2 text-[10.5px] disabled:opacity-50"
                  >
                    <Send className="h-3 w-3" />
                    {submittingId === selected.id ? "Submitting…" : "Submit for review"}
                  </button>
                  {!readyToSubmit && (
                    <p className="text-[9px] leading-relaxed text-amber-200/80">
                      Complete the title, mission and abstract requirements above before submitting.
                    </p>
                  )}
                  {selected.status === "Revision requested" && readyToSubmit && (
                    <p className="text-[9px] leading-relaxed text-amber-200/80">
                      Revision requested: update the details, then resubmit when ready.
                    </p>
                  )}
                </div>
              ) : selected.status === "In review" ? (
                <p className="mt-4 text-[9px] leading-relaxed text-slate-600">
                  Editorial review is in progress. You will receive a notification when a decision is recorded.
                </p>
              ) : selected.status === "Accepted" ? (
                <p className="mt-4 text-[9px] leading-relaxed text-slate-500">
                  Accepted. The editorial team will publish the record and link it to the archive.
                </p>
              ) : selected.status === "Published" ? (
                <div className="mt-4 rounded-xl border border-teal-400/20 bg-teal-500/[0.06] p-3">
                  <p className="text-[10px] font-semibold text-teal-100">Published in VIGYAAN</p>
                  <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400">
                    This manuscript is live in the public publication catalogue.
                  </p>
                  <Link to="/vigyaan" className="site-link-arrow mt-1.5 text-[10px]">
                    View VIGYAAN catalogue <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              ) : selected.status === "Rejected" ? (
                <p className="mt-4 text-[9px] leading-relaxed text-rose-200/80">
                  This submission was not accepted. Start a new draft with a revised approach or{" "}
                  <Link to="/contact" className="underline underline-offset-2 hover:text-white">
                    contact the editorial team
                  </Link>
                  .
                </p>
              ) : (
                <p className="mt-4 text-[9px] leading-relaxed text-slate-600">
                  Editorial status is managed by the VIGYAAN review team. You will receive a notification when a
                  decision is recorded.
                </p>
              )}
            </Panel>
          )}

          <Panel
            title="Submission checklist"
            description={selected ? `${readyCount} of ${checklist.length} checks complete` : "Select a record to check its readiness"}
          >
            {selected ? (
              <>
                <div className="space-y-1">
                  {checklist.map((item) => (
                    <div key={item.label} className="flex items-center gap-2 py-1.5 text-[10.5px]">
                      <span
                        className={cn(
                          "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                          item.done
                            ? "border-teal-400/30 bg-teal-400/15 text-teal-200"
                            : "border-white/15 text-slate-600",
                        )}
                      >
                        {item.done && <CheckCircle2 className="h-2.5 w-2.5" />}
                      </span>
                      <span className={item.done ? "text-slate-300" : "text-slate-500"}>{item.label}</span>
                    </div>
                  ))}
                </div>
                {isEditable(selected.status) && readyCount < checklist.length && (
                  <p className="mt-2 rounded-lg border border-amber-400/15 bg-amber-400/[0.05] px-2.5 py-2 text-[9px] leading-relaxed text-amber-100/80">
                    Missing items can be fixed with <span className="font-semibold">Edit</span> above before submitting.
                  </p>
                )}
              </>
            ) : (
              <p className="py-3 text-center text-[10px] text-slate-500">
                Create or select a submission to see its readiness checklist.
              </p>
            )}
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
          { icon: FileText, title: "Prepare metadata", body: "Mission, type and a clear abstract for reviewers." },
          { icon: GitPullRequest, title: "Follow review", body: "Stage-by-stage status and editorial decisions." },
          { icon: FileCheck2, title: "Publish and link", body: "A public VIGYAAN record once accepted and published." },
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-[10px] text-slate-500">
        <span>Submissions are stored in the ISSDC database and visible only to you and the review team.</span>
        <div className="flex items-center gap-3">
          <Link to="/contact" className="flex items-center gap-1 text-sci-300 hover:text-white">
            Contact editors <ArrowUpRight className="h-3 w-3" />
          </Link>
          <Link to="/portal/applications" className="flex items-center gap-1 text-sci-300 hover:text-white">
            Application tracking <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
