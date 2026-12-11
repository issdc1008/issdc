import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Database,
  FlaskConical,
  FolderKanban,
  Plus,
  Send,
  Sparkles,
  Telescope,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { MISSIONS } from "../../data/site";
import { DATA_REQUESTS, SCIENTIST_PROJECTS } from "../../data/portal";
import { formatDate, ROLE_LABELS } from "../../lib/site";
import { useDemoSession } from "../../lib/useDemoSession";
import { useFocusSection } from "../../lib/useFocusSection";
import { DemoBanner, Panel, PortalPageHeader, ProgressBar, SessionHint, StatCard } from "../../components/portal/PortalUI";
import { StatusPill, statusTone } from "../../components/site/ui";

const COLLABORATORS = [
  { name: "Mission archive team", role: "Data curation", initials: "MA", tone: "blue" as const },
  { name: "Payload science lead", role: "Instrument science", initials: "PS", tone: "teal" as const },
  { name: "Data operations", role: "Product generation", initials: "DO", tone: "saffron" as const },
  { name: "Collaborating institute", role: "Analysis partner", initials: "CI", tone: "blue" as const },
];

export function ScientistDashboard() {
  const session = useDemoSession();
  const focus = useFocusSection();
  const [requests, setRequests] = useState(DATA_REQUESTS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ dataset: "", mission: MISSIONS[0]?.name ?? "" });
  const [notice, setNotice] = useState("");

  const activeProjects = SCIENTIST_PROJECTS.filter((project) => project.status === "Active").length;
  const collaborators = SCIENTIST_PROJECTS.reduce((total, project) => total + project.collaborators, 0);

  const addRequest = (event: React.FormEvent) => {
    event.preventDefault();
    if (form.dataset.trim().length < 8) {
      setNotice("Describe the dataset in at least 8 characters.");
      return;
    }
    const request = {
      id: `DR-2026-${120 + requests.length}`,
      dataset: form.dataset.trim(),
      mission: form.mission,
      requested: new Date().toISOString().slice(0, 10),
      status: "Processing",
    };
    setRequests((current) => [request, ...current]);
    setNotice(`${request.id} added as a sample data request in this browser session.`);
    setForm({ dataset: "", mission: MISSIONS[0]?.name ?? "" });
    setShowForm(false);
  };

  return (
    <div>
      <PortalPageHeader
        eyebrow="Scientist collaboration"
        title={
          <>
            Projects, data and
            <span className="block text-sci-300">the people behind them.</span>
          </>
        }
        description="A concept workspace for principal investigators and collaborating scientists using ISSDC mission data."
        actions={
          <>
            <button type="button" onClick={() => setShowForm((value) => !value)} className="btn-teal py-2 text-[11.5px]">
              {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showForm ? "Close form" : "Request sample data"}
            </button>
            <Link to="/research" className="btn-ghost py-2 text-[11.5px]">
              Research & collaboration
            </Link>
          </>
        }
        aside={<SessionHint signedIn={Boolean(session)} role={session ? ROLE_LABELS[session.role] : "Guest"} />}
      />

      <DemoBanner />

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

      {showForm && (
        <form onSubmit={addRequest} className="mb-4 rounded-2xl border border-teal-400/20 bg-teal-500/[0.06] p-4">
          <p className="font-site text-[13px] font-semibold text-white">New sample data request</p>
          <p className="mt-0.5 text-[10px] text-slate-500">Demonstrates the request interface. No request is sent or approved.</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-[1.6fr_1fr_auto]">
            <div>
              <label htmlFor="request-dataset" className="site-label">
                Dataset or product
              </label>
              <input
                id="request-dataset"
                value={form.dataset}
                onChange={(event) => setForm((current) => ({ ...current, dataset: event.target.value }))}
                className="site-input-dark text-[11.5px]"
                placeholder="e.g. AstroSat LAXPC level-1 event files"
              />
            </div>
            <div>
              <label htmlFor="request-mission" className="site-label">
                Mission
              </label>
              <select
                id="request-mission"
                value={form.mission}
                onChange={(event) => setForm((current) => ({ ...current, mission: event.target.value }))}
                className="site-input-dark text-[11.5px]"
              >
                {MISSIONS.map((mission) => (
                  <option key={mission.slug} value={mission.name} className="bg-navy-900">
                    {mission.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-teal self-end py-2.5 text-[11px]">
              <Send className="h-3 w-3" /> Add request
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<FolderKanban className="h-4 w-4" />} label="Active projects" value={String(activeProjects)} delta={`${SCIENTIST_PROJECTS.length} total`} tone="teal" />
        <StatCard icon={<Database className="h-4 w-4" />} label="Data requests" value={String(requests.length)} delta={`${requests.filter((r) => r.status === "Approved").length} approved`} tone="blue" />
        <StatCard icon={<Users className="h-4 w-4" />} label="Collaborators" value={String(collaborators)} delta="Across projects" tone="saffron" />
        <StatCard icon={<FlaskConical className="h-4 w-4" />} label="Proposal status" value="Active" delta="Application demo" tone="teal" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <Panel
            id="section-projects"
            className={focus === "projects" ? "ring-2 ring-sci-400/30" : undefined}
            title="Research projects"
            description="Concept projects linked to archived missions"
          >
            <div className="space-y-3">
              {SCIENTIST_PROJECTS.map((project) => (
                <div
                  key={project.id}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 transition-colors hover:border-sci-400/20"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[11.5px] font-semibold text-slate-100">{project.title}</p>
                        <StatusPill tone={statusTone(project.status)}>{project.status}</StatusPill>
                      </div>
                      <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-slate-500">
                        {project.id} · {project.mission} · {project.role}
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] text-slate-400">
                      {project.collaborators} collaborators
                    </span>
                  </div>
                  <div className="mt-2.5">
                    <ProgressBar value={project.progress} label="Progress" />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[9px] text-slate-600">
                    <span>Updated {formatDate(project.updated)}</span>
                    <button type="button" className="text-sci-300 hover:text-white">
                      Project workspace →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel
            title="Data requests"
            description="Sample archive access requests"
            action={
              <button type="button" onClick={() => setShowForm(true)} className="text-[10px] font-semibold text-sci-300 hover:text-white">
                New request
              </button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[8.5px] uppercase tracking-[0.13em] text-slate-500">
                    <th className="pb-2 pr-3 font-medium">Dataset</th>
                    <th className="pb-2 pr-3 font-medium">Mission</th>
                    <th className="pb-2 pr-3 font-medium">Requested</th>
                    <th className="pb-2 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id} className="border-b border-white/[0.05] last:border-0">
                      <td className="py-2.5 pr-3">
                        <p className="text-[10.5px] font-medium text-slate-200">{request.dataset}</p>
                        <p className="font-mono text-[8px] text-slate-600">{request.id}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-[10px] text-slate-400">{request.mission}</td>
                      <td className="py-2.5 pr-3 font-mono text-[9px] text-slate-500">{formatDate(request.requested)}</td>
                      <td className="py-2.5 text-right">
                        <StatusPill tone={statusTone(request.status)}>{request.status}</StatusPill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Collaborators" description="Illustrative project roles">
            <div className="space-y-2">
              {COLLABORATORS.map((person) => (
                <div key={person.name} className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-white/[0.03]">
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border font-mono text-[9px] ${
                      person.tone === "teal"
                        ? "border-teal-400/25 bg-teal-400/10 text-teal-200"
                        : person.tone === "saffron"
                          ? "border-saffron-400/25 bg-saffron-400/10 text-saffron-200"
                          : "border-sci-400/25 bg-sci-500/10 text-sci-200"
                    }`}
                  >
                    {person.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[10.5px] font-semibold text-slate-200">{person.name}</p>
                    <p className="text-[9px] text-slate-500">{person.role}</p>
                  </div>
                  <span className="ml-auto rounded-full border border-white/10 px-1.5 py-0.5 text-[8px] uppercase tracking-wider text-slate-600">
                    Demo
                  </span>
                </div>
              ))}
            </div>
            <button type="button" className="btn-ghost mt-3 w-full py-2 text-[10.5px]">
              <Users className="h-3 w-3" /> Invite collaborator
            </button>
          </Panel>

          <Panel title="Proposal snapshot" description="Application ISSDC-2026-0031">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] text-slate-300">Scientist collaboration access</span>
              <StatusPill tone="teal">Shortlisted</StatusPill>
            </div>
            <div className="mt-3">
              <ProgressBar value={75} label="Onboarding" />
            </div>
            <div className="mt-3 space-y-1.5 text-[9.5px] text-slate-500">
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-teal-300" /> Scientific review complete
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3 text-teal-300" /> Data access approved
              </p>
              <p className="flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-sci-300" /> Workspace activation in progress
              </p>
            </div>
            <Link to="/portal/applications" className="site-link-arrow mt-3 text-[10px]">
              Full timeline <ArrowRight className="h-3 w-3" />
            </Link>
          </Panel>

          <div className="rounded-2xl border border-sci-400/15 bg-sci-500/[0.06] p-4">
            <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
              <Telescope className="h-3.5 w-3.5 text-sci-300" /> Find archived products
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
              Browse PRADAN and mission documentation before submitting a formal request.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <a
                href="https://pradan.issdc.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost py-1.5 text-[10px]"
              >
                PRADAN <ArrowUpRight className="h-2.5 w-2.5" />
              </a>
              <Link to="/data" className="btn-ghost py-1.5 text-[10px]">
                Data & services
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/15 bg-amber-400/[0.04] p-4">
            <p className="flex items-center gap-2 text-[10.5px] font-semibold text-amber-200">
              <Sparkles className="h-3.5 w-3.5" /> Concept workspace
            </p>
            <p className="mt-1 text-[9.5px] leading-relaxed text-amber-100/70">
              Projects, collaborators and data requests are illustrative. Real access is governed by ISSDC and mission
              teams.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
