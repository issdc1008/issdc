import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Filter,
  Pencil,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { AuthorSubmission } from "../../data/portal";
import { portalApi } from "../../lib/portalApi";
import { useApiResource, useNotice } from "../../lib/hooks";
import { formatDate } from "../../lib/site";
import { useSession } from "../../lib/useSession";
import { Panel, PortalPageHeader, RecordNotice, StatCard } from "../../components/portal/PortalUI";
import { EmptyState, InlineNotice, StatusPill, statusTone } from "../../components/site/ui";
import { cn } from "../../lib/utils";

const STATUS_OPTIONS = [
  "In review",
  "Revision requested",
  "Accepted",
  "Published",
  "Rejected",
  "Draft",
] as const;

const FILTER_OPTIONS = ["All statuses", ...STATUS_OPTIONS] as const;

export function AdminSubmissionsPage() {
  const session = useSession();
  const { data, loading, error, reload } = useApiResource(() => portalApi.submissions(), [session?.id]);
  const { notice, tone, show, clear } = useNotice();
  const submissions = useMemo(() => data ?? [], [data]);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof FILTER_OPTIONS)[number]>("All statuses");
  const [selectedId, setSelectedId] = useState("");
  const [nextStatus, setNextStatus] = useState("");
  const [reviewers, setReviewers] = useState(0);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return submissions.filter((submission) => {
      const matchesStatus = statusFilter === "All statuses" || submission.status === statusFilter;
      const matchesQuery =
        !term ||
        submission.title.toLowerCase().includes(term) ||
        submission.id.toLowerCase().includes(term) ||
        submission.mission.toLowerCase().includes(term) ||
        (submission.author ?? "").toLowerCase().includes(term) ||
        (submission.authorEmail ?? "").toLowerCase().includes(term);
      return matchesStatus && matchesQuery;
    });
  }, [query, statusFilter, submissions]);

  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? submissions[0];

  useEffect(() => {
    if (!selected) return;
    setNextStatus(selected.status);
    setReviewers(selected.reviewers);
  }, [selected?.id, selected?.status, selected?.reviewers]);

  const inReview = submissions.filter((item) => item.status === "In review").length;
  const revision = submissions.filter((item) => item.status === "Revision requested").length;
  const published = submissions.filter((item) => item.status === "Published").length;
  const rejected = submissions.filter((item) => item.status === "Rejected").length;

  const dirty =
    Boolean(selected) &&
    (nextStatus !== selected?.status || reviewers !== selected?.reviewers) &&
    STATUS_OPTIONS.includes(nextStatus as (typeof STATUS_OPTIONS)[number]);

  const saveDecision = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || !dirty) return;
    setBusy(true);
    try {
      const updated = await portalApi.updateSubmission(selected.id, {
        status: nextStatus,
        reviewers,
      });
      show(
        `${updated.id} is now ${updated.status}.` +
          (nextStatus === "Published"
            ? " The public VIGYAAN record is live."
            : " The author has been notified."),
      );
      reload();
      window.dispatchEvent(new Event("issdc:notifications-changed"));
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The decision could not be saved.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PortalPageHeader
        eyebrow="VIGYAAN editorial review"
        title={
          <>
            Guide submissions
            <span className="block text-sci-300">from review to publication.</span>
          </>
        }
        description="Review author manuscripts, record decisions and publish accepted records to the public VIGYAAN catalogue."
        actions={
          <>
            <Link to="/portal/author" className="btn-ghost py-2 text-[11.5px]">
              Author workspace
            </Link>
            <Link to="/vigyaan" className="btn-ghost py-2 text-[11.5px]">
              Public VIGYAAN
            </Link>
          </>
        }
        aside={
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-center">
            <p className="font-site text-[24px] font-semibold leading-none text-white">{inReview + revision}</p>
            <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.13em] text-slate-500">Awaiting decision</p>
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

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<FileText className="h-4 w-4" />}
          label="Submissions"
          value={String(submissions.length)}
          delta="All authors"
          tone="blue"
        />
        <StatCard
          icon={<Clock className="h-4 w-4" />}
          label="In review"
          value={String(inReview)}
          delta="Awaiting decision"
          tone="saffron"
        />
        <StatCard
          icon={<RotateCcw className="h-4 w-4" />}
          label="Revision requested"
          value={String(revision)}
          delta="With authors"
          tone="saffron"
        />
        <StatCard
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Published"
          value={String(published)}
          delta={rejected > 0 ? `${rejected} rejected` : "Live in VIGYAAN"}
          tone="teal"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by title, author, ID or mission…"
                className="site-input-dark pl-8 text-[11.5px]"
                aria-label="Search submissions"
              />
            </div>
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as (typeof FILTER_OPTIONS)[number])}
                aria-label="Filter submissions by status"
                className="site-input-dark appearance-none pl-8 pr-7 text-[11.5px] sm:w-52"
              >
                {FILTER_OPTIONS.map((option) => (
                  <option key={option} value={option} className="bg-navy-900">
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Panel
            className="min-w-0"
            title="Submission queue"
            description={`${filtered.length} of ${submissions.length} submissions`}
            action={
              <Link to="/vigyaan" className="text-[10px] font-semibold text-sci-300 hover:text-white">
                Public catalogue
              </Link>
            }
          >
            {loading && submissions.length === 0 ? (
              <div className="space-y-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-16 animate-pulse rounded-xl border border-white/[0.08] bg-white/[0.03]" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<FileCheck2 className="h-5 w-5" />}
                title={submissions.length === 0 ? "No author submissions yet" : "No submissions match"}
                description={
                  submissions.length === 0
                    ? "When authors submit manuscripts for review they will appear here."
                    : "Try a different search term or status filter."
                }
                action={
                  submissions.length > 0 ? (
                    <button
                      type="button"
                      className="btn-ghost py-2 text-[11px]"
                      onClick={() => {
                        setQuery("");
                        setStatusFilter("All statuses");
                      }}
                    >
                      Clear filters
                    </button>
                  ) : undefined
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] table-fixed border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[8.5px] uppercase tracking-[0.13em] text-slate-500">
                      <th className="w-[25%] pb-2 pr-3 font-medium">Manuscript</th>
                      <th className="w-[13%] pb-2 pr-3 font-medium">Author</th>
                      <th className="w-[16%] pb-2 pr-3 font-medium">Mission</th>
                      <th className="w-[14%] pb-2 pr-3 font-medium">Updated</th>
                      <th className="w-[23%] pb-2 pr-3 font-medium">Status</th>
                      <th className="w-[9%] pb-2 text-right font-medium">Open</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((submission) => (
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
                          <p className="truncate text-[10px] text-slate-300">{submission.author || "Unknown author"}</p>
                          <p className="truncate text-[8.5px] text-slate-600">{submission.authorEmail || "—"}</p>
                        </td>
                        <td className="min-w-0 py-2.5 pr-3">
                          <p className="truncate text-[10px] text-slate-400">{submission.mission || "Not linked"}</p>
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-3 font-mono text-[8.5px] text-slate-500">
                          {formatDate(submission.lastUpdate)}
                        </td>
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

          <div className="flex items-center gap-2 rounded-2xl border border-amber-400/15 bg-amber-400/[0.04] p-3 text-[9.5px] leading-relaxed text-amber-100/80">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            Status changes notify the author. Publishing creates or updates a public record in the VIGYAAN catalogue;
            moving a record away from Published removes that public entry.
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          {selected ? (
            <Panel
              className="min-w-0"
              title="Manuscript review"
              description={selected.id}
              action={<StatusPill tone={statusTone(selected.status)}>{selected.status}</StatusPill>}
            >
              <p className="text-[12px] font-semibold leading-snug text-white">{selected.title}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[9.5px] text-slate-500">
                <span className="flex items-center gap-1">
                  <UserRound className="h-3 w-3" /> {selected.author || "Unknown author"}
                </span>
                <span className="h-3 w-px bg-white/10" />
                <span>{selected.authorEmail || "No email"}</span>
              </div>
              {selected.authorAffiliation && (
                <p className="mt-0.5 text-[9px] text-slate-600">{selected.authorAffiliation}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] text-slate-500">
                <span>{selected.type}</span>
                <span className="h-3 w-px bg-white/10" />
                <span>{selected.mission || "Not linked to a mission"}</span>
                <span className="h-3 w-px bg-white/10" />
                <span>{selected.reviewers} reviewer{selected.reviewers === 1 ? "" : "s"}</span>
              </div>
              <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-slate-600">
                Started {formatDate(selected.submitted)} · Updated {formatDate(selected.lastUpdate)}
              </p>
              {selected.abstract ? (
                <p className="mt-3 whitespace-pre-wrap text-[10.5px] leading-relaxed text-slate-400">
                  {selected.abstract}
                </p>
              ) : (
                <p className="mt-3 text-[10px] italic text-slate-600">No abstract supplied.</p>
              )}

              <form onSubmit={saveDecision} className="mt-4 space-y-3 border-t border-white/[0.07] pt-4">
                <div>
                  <label htmlFor="review-status" className="site-label">
                    Editorial decision
                  </label>
                  <select
                    id="review-status"
                    value={nextStatus}
                    onChange={(event) => setNextStatus(event.target.value)}
                    className="site-input-dark text-[11.5px]"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status} className="bg-navy-900">
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="review-reviewers" className="site-label">
                    Reviewers assigned
                  </label>
                  <input
                    id="review-reviewers"
                    type="number"
                    min={0}
                    max={10}
                    value={reviewers}
                    onChange={(event) => setReviewers(Math.max(0, Math.min(10, Number(event.target.value) || 0)))}
                    className="site-input-dark text-[11.5px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy || !dirty}
                  className="btn-teal w-full py-2 text-[11px] disabled:opacity-50"
                >
                  {nextStatus === "Published" && nextStatus !== selected.status ? (
                    <>
                      <Send className="h-3.5 w-3.5" /> {busy ? "Publishing…" : "Publish decision"}
                    </>
                  ) : (
                    <>
                      <Pencil className="h-3.5 w-3.5" /> {busy ? "Saving…" : "Save decision"}
                    </>
                  )}
                </button>
                {!dirty && (
                  <p className="text-center text-[9px] text-slate-600">
                    Change the decision or reviewer count to save an update.
                  </p>
                )}
              </form>

              {selected.status === "Published" && (
                <div className="mt-3 rounded-xl border border-teal-400/20 bg-teal-500/[0.06] p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold text-teal-100">
                    <BookOpen className="h-3 w-3" /> Live in the public catalogue
                  </p>
                  <Link to="/vigyaan" className="site-link-arrow mt-1 text-[9.5px]">
                    Open VIGYAAN <BookOpen className="h-2.5 w-2.5" />
                  </Link>
                </div>
              )}
            </Panel>
          ) : (
            <Panel title="No submission selected">
              <p className="text-[10.5px] text-slate-500">Select a submission to review its details and decision.</p>
            </Panel>
          )}

          <Panel title="Editorial guidance" description="Consistent, transparent decisions">
            <div className="space-y-2.5">
              {[
                ["In review", "The manuscript is with the editorial team."],
                ["Revision requested", "The author can edit and resubmit the manuscript."],
                ["Accepted", "The manuscript is approved but not yet public."],
                ["Published", "The record appears in the public VIGYAAN catalogue."],
                ["Rejected", "The author is notified and can contact the editors."],
              ].map(([label, body]) => (
                <div key={label}>
                  <p className="text-[10px] font-semibold text-slate-200">{label}</p>
                  <p className="mt-0.5 text-[9.5px] leading-relaxed text-slate-500">{body}</p>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
