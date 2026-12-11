import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  FilePlus2,
  FileStack,
  Filter,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MISSIONS } from "../../data/site";
import { CONTENT_RECORDS, type ContentRecord } from "../../data/portal";
import { formatDate } from "../../lib/site";
import { DemoBanner, Panel, PortalPageHeader, StatCard } from "../../components/portal/PortalUI";
import { EmptyState, InlineNotice, StatusPill, statusTone } from "../../components/site/ui";
import { cn } from "../../lib/utils";

const TYPES: ContentRecord["type"][] = ["Mission page", "Announcement", "Learning module", "Event", "Document"];
const STATUSES: ContentRecord["status"][] = ["Published", "In review", "Draft"];

export function ContentPage() {
  const [records, setRecords] = useState<ContentRecord[]>(CONTENT_RECORDS);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All types");
  const [status, setStatus] = useState("All statuses");
  const [selected, setSelected] = useState<string>(CONTENT_RECORDS[0]?.id ?? "");
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState({
    title: "",
    type: "Mission page" as ContentRecord["type"],
    mission: MISSIONS[0]?.name ?? "",
    summary: "",
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((record) => {
      const matchesType = type === "All types" || record.type === type;
      const matchesStatus = status === "All statuses" || record.status === status;
      const matchesQuery =
        !q ||
        record.title.toLowerCase().includes(q) ||
        record.summary.toLowerCase().includes(q) ||
        record.owner.toLowerCase().includes(q) ||
        record.mission.toLowerCase().includes(q);
      return matchesType && matchesStatus && matchesQuery;
    });
  }, [records, query, type, status]);

  const active = records.find((record) => record.id === selected) ?? records[0] ?? null;

  const updateStatus = (id: string, next: ContentRecord["status"]) => {
    setRecords((current) =>
      current.map((record) =>
        record.id === id ? { ...record, status: next, updated: new Date().toISOString().slice(0, 10) } : record,
      ),
    );
    setNotice(`Status updated to “${next}” for this session only.`);
  };

  const remove = (id: string) => {
    setRecords((current) => current.filter((record) => record.id !== id));
    setNotice("Record removed from the local demo list.");
  };

  const addRecord = (event: React.FormEvent) => {
    event.preventDefault();
    if (draft.title.trim().length < 5 || draft.summary.trim().length < 10) {
      setNotice("Add a title (5+ characters) and a summary (10+ characters).");
      return;
    }
    const record: ContentRecord = {
      id: `CNT-${200 + records.length}`,
      title: draft.title.trim(),
      type: draft.type,
      status: "Draft",
      owner: "Demo editor",
      updated: new Date().toISOString().slice(0, 10),
      mission: draft.mission,
      summary: draft.summary.trim(),
    };
    setRecords((current) => [record, ...current]);
    setSelected(record.id);
    setDraft({ title: "", type: "Mission page", mission: MISSIONS[0]?.name ?? "", summary: "" });
    setShowForm(false);
    setNotice(`${record.id} created as a draft in this browser session.`);
  };

  const published = records.filter((record) => record.status === "Published").length;
  const review = records.filter((record) => record.status === "In review").length;
  const drafts = records.filter((record) => record.status === "Draft").length;

  return (
    <div>
      <PortalPageHeader
        eyebrow="Content management"
        title={
          <>
            Draft, review,
            <span className="block text-sci-300">publish — carefully.</span>
          </>
        }
        description="A frontend-only content workspace for mission pages, announcements, learning modules, events and documents."
        actions={
          <>
            <button type="button" onClick={() => setShowForm((value) => !value)} className="btn-primary py-2 text-[11.5px]">
              {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showForm ? "Close editor" : "New content"}
            </button>
            <Link to="/portal/admin" className="btn-ghost py-2 text-[11.5px]">
              Admin dashboard
            </Link>
          </>
        }
      />

      <DemoBanner>
        Content changes are local to this page and reset on reload. No CMS, database, file upload or real publishing is
        connected.
      </DemoBanner>

      {notice && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-teal-400/20 bg-teal-400/[0.07] px-3.5 py-2.5 text-[10.5px] text-teal-100">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> {notice}
          </span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss" className="text-teal-300/70 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<FileStack className="h-4 w-4" />} label="Content items" value={String(records.length)} delta="Local demo" tone="blue" />
        <StatCard icon={<CheckCircle2 className="h-4 w-4" />} label="Published" value={String(published)} delta="Visible in concept" tone="teal" />
        <StatCard icon={<Eye className="h-4 w-4" />} label="In review" value={String(review)} delta="Editorial check" tone="saffron" />
        <StatCard icon={<FilePlus2 className="h-4 w-4" />} label="Drafts" value={String(drafts)} delta="Not published" tone="neutral" />
      </div>

      {showForm && (
        <form onSubmit={addRecord} className="mt-4 rounded-2xl border border-sci-400/20 bg-sci-500/[0.06] p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-site text-[13px] font-semibold text-white">Create content</p>
              <p className="mt-0.5 text-[10px] text-slate-500">The record is added as a draft in local component state.</p>
            </div>
            <FilePlus2 className="h-4 w-4 text-sci-300" />
          </div>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="content-title" className="site-label">
                Title
              </label>
              <input
                id="content-title"
                value={draft.title}
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                className="site-input-dark text-[11.5px]"
                placeholder="e.g. Chandrayaan-3 data products overview"
              />
            </div>
            <div>
              <label htmlFor="content-type" className="site-label">
                Content type
              </label>
              <select
                id="content-type"
                value={draft.type}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, type: event.target.value as ContentRecord["type"] }))
                }
                className="site-input-dark text-[11.5px]"
              >
                {TYPES.map((option) => (
                  <option key={option} value={option} className="bg-navy-900">
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="content-mission" className="site-label">
                Mission / area
              </label>
              <select
                id="content-mission"
                value={draft.mission}
                onChange={(event) => setDraft((current) => ({ ...current, mission: event.target.value }))}
                className="site-input-dark text-[11.5px]"
              >
                {[...MISSIONS.map((mission) => mission.name), "ISDA", "VIGYAAN", "GYAAN"].map((option) => (
                  <option key={option} value={option} className="bg-navy-900">
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="content-summary" className="site-label">
                Summary
              </label>
              <textarea
                id="content-summary"
                value={draft.summary}
                onChange={(event) => setDraft((current) => ({ ...current, summary: event.target.value }))}
                rows={2}
                className="site-input-dark resize-y text-[11.5px]"
                placeholder="Short description of the content item…"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button type="submit" className="btn-teal py-2 text-[11px]">
              <FilePlus2 className="h-3.5 w-3.5" /> Create draft
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search content…"
                className="site-input-dark pl-8 text-[11.5px]"
                aria-label="Search content records"
              />
            </div>
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="site-input-dark appearance-none pl-8 pr-7 text-[11.5px]"
                aria-label="Filter content type"
              >
                {["All types", ...TYPES].map((option) => (
                  <option key={option} value={option} className="bg-navy-900">
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="site-input-dark text-[11.5px] sm:w-40"
              aria-label="Filter content status"
            >
              {["All statuses", ...STATUSES].map((option) => (
                <option key={option} value={option} className="bg-navy-900">
                  {option}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<FileStack className="h-5 w-5" />}
              title="No content records match"
              description="Adjust the search or filters, or create a new draft."
              action={
                <button
                  type="button"
                  className="btn-ghost py-2 text-[11px]"
                  onClick={() => {
                    setQuery("");
                    setType("All types");
                    setStatus("All statuses");
                  }}
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
              <div className="hidden grid-cols-[1.5fr_110px_100px_90px_120px] gap-3 border-b border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500 lg:grid">
                <span>Content</span>
                <span>Type</span>
                <span>Owner</span>
                <span>Updated</span>
                <span className="text-right">Status</span>
              </div>
              {filtered.map((record) => (
                <div
                  key={record.id}
                  className={cn(
                    "grid gap-2 border-b border-white/[0.06] px-3.5 py-3 transition-colors last:border-0 hover:bg-white/[0.03] lg:grid-cols-[1.5fr_110px_100px_90px_120px] lg:items-center lg:gap-3",
                    selected === record.id && "bg-sci-500/[0.06]",
                  )}
                >
                  <button type="button" onClick={() => setSelected(record.id)} className="min-w-0 text-left">
                    <p className="truncate text-[11px] font-semibold text-slate-200">{record.title}</p>
                    <p className="truncate font-mono text-[8px] text-slate-600">
                      {record.id} · {record.mission}
                    </p>
                  </button>
                  <span className="text-[9.5px] text-slate-400">{record.type}</span>
                  <span className="truncate text-[9.5px] text-slate-400">{record.owner}</span>
                  <span className="font-mono text-[8.5px] text-slate-500">{formatDate(record.updated)}</span>
                  <div className="text-left lg:text-right">
                    <StatusPill tone={statusTone(record.status)}>{record.status}</StatusPill>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 text-[10px] text-slate-500">
            <span>
              Showing <span className="font-semibold text-slate-300">{filtered.length}</span> of {records.length} records
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-slate-600">Local demo state</span>
          </div>
        </div>

        <div className="space-y-4">
          {active ? (
            <Panel
              title="Record preview"
              description={active.id}
              action={<StatusPill tone={statusTone(active.status)}>{active.status}</StatusPill>}
            >
              <p className="text-[12px] font-semibold leading-snug text-white">{active.title}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[9px] text-slate-500">
                <span>{active.type}</span>
                <span className="h-3 w-px bg-white/10" />
                <span>{active.mission}</span>
                <span className="h-3 w-px bg-white/10" />
                <span>Updated {formatDate(active.updated)}</span>
              </div>
              <p className="mt-2.5 text-[10.5px] leading-relaxed text-slate-400">{active.summary}</p>
              <div className="mt-3.5 flex flex-wrap gap-2 border-t border-white/[0.07] pt-3">
                {active.status !== "Published" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(active.id, "Published")}
                    className="btn-teal py-1.5 text-[10px]"
                  >
                    <CheckCircle2 className="h-3 w-3" /> Publish
                  </button>
                )}
                {active.status !== "In review" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(active.id, "In review")}
                    className="btn-ghost py-1.5 text-[10px]"
                  >
                    <Send className="h-3 w-3" /> Send to review
                  </button>
                )}
                {active.status !== "Draft" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(active.id, "Draft")}
                    className="btn-ghost py-1.5 text-[10px]"
                  >
                    <RotateCcw className="h-3 w-3" /> Unpublish
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(active.id)}
                  className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] text-rose-300/80 hover:bg-rose-500/10 hover:text-rose-200"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
              <p className="mt-2 text-[9px] leading-relaxed text-slate-600">
                Actions change only the local record list. The public concept pages are not updated.
              </p>
            </Panel>
          ) : (
            <Panel title="No record selected">
              <p className="text-[10.5px] text-slate-500">Create or select a record to preview its content.</p>
            </Panel>
          )}

          <Panel title="Publishing checklist" description="Concept editorial guidance">
            {[
              ["Source is official or clearly marked sample", true],
              ["Mission and date are accurate", true],
              ["Data access route is correct", false],
              ["Links resolve to the intended page", false],
              ["Contact path is included", false],
            ].map(([label, done]) => (
              <div key={label as string} className="flex items-center gap-2 py-1.5 text-[10px]">
                <span
                  className={cn(
                    "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                    done ? "border-teal-400/30 bg-teal-400/15 text-teal-200" : "border-white/15 text-slate-600",
                  )}
                >
                  {done && <CheckCircle2 className="h-2.5 w-2.5" />}
                </span>
                <span className={done ? "text-slate-300" : "text-slate-500"}>{label}</span>
              </div>
            ))}
          </Panel>

          <div className="rounded-2xl border border-teal-400/15 bg-teal-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-300" /> Source-first publishing
            </p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-slate-400">
              Keep official claims linked to ISSDC/ISRO pages, and keep sample content visibly labelled.
            </p>
            <div className="mt-2.5 flex gap-2">
              <Link to="/news" className="btn-ghost py-1.5 text-[9.5px]">
                News
              </Link>
              <Link to="/documents" className="btn-ghost py-1.5 text-[9.5px]">
                Documents
              </Link>
            </div>
          </div>

          <InlineNotice tone="warning" icon={<Sparkles className="h-3.5 w-3.5" />}>
            This CMS is a UI demonstration. A real implementation would require server-side validation, roles, audit
            history and a persistent content store.
          </InlineNotice>
        </div>
      </div>
    </div>
  );
}
