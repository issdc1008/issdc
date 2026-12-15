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
  Telescope,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { PortalApplication, ScientistProject } from "../../data/portal";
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

type FormMode = "project" | "request" | null;

export function ScientistDashboard() {
  const session = useSession();
  const focus = useFocusSection();
  const { missions } = useSiteContent();
  const projectsResource = useApiResource(() => portalApi.projects(), [session?.id]);
  const requestsResource = useApiResource(() => portalApi.dataRequests(), [session?.id]);
  const applicationsResource = useApiResource(() => portalApi.applications(), [session?.id]);
  const { notice, tone, show, clear } = useNotice();

  const projects = projectsResource.data ?? [];
  const requests = requestsResource.data ?? [];
  const applications: PortalApplication[] = applicationsResource.data ?? [];
  const application = applications[0];

  const [mode, setMode] = useState<FormMode>(null);
  const [busy, setBusy] = useState(false);
  const [projectForm, setProjectForm] = useState({ title: "", mission: "", description: "" });
  const [requestForm, setRequestForm] = useState({ dataset: "", mission: "", purpose: "" });

  const activeProjects = projects.filter((project) => project.status === "Active").length;
  const collaborators = projects.reduce((total, project) => total + project.collaborators, 0);

  const reloadAll = () => {
    projectsResource.reload();
    requestsResource.reload();
    applicationsResource.reload();
  };

  const createProject = async (event: React.FormEvent) => {
    event.preventDefault();
    if (projectForm.title.trim().length < 4) {
      show("Give the project a title of at least 4 characters.", "error");
      return;
    }
    setBusy(true);
    try {
      const project = await portalApi.createProject({
        title: projectForm.title.trim(),
        mission: projectForm.mission || missions[0]?.name || "",
        description: projectForm.description.trim(),
      });
      show(`Project ${project.id} created.`);
      setProjectForm({ title: "", mission: "", description: "" });
      setMode(null);
      projectsResource.reload();
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The project could not be created.", "error");
    } finally {
      setBusy(false);
    }
  };

  const createRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (requestForm.dataset.trim().length < 3) {
      show("Describe the dataset in at least 3 characters.", "error");
      return;
    }
    setBusy(true);
    try {
      const request = await portalApi.createDataRequest({
        dataset: requestForm.dataset.trim(),
        mission: requestForm.mission || missions[0]?.name || "",
        purpose: requestForm.purpose.trim(),
      });
      show(`Data request ${request.id} submitted.`);
      setRequestForm({ dataset: "", mission: "", purpose: "" });
      setMode(null);
      requestsResource.reload();
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "The data request could not be submitted.", "error");
    } finally {
      setBusy(false);
    }
  };

  const advanceProject = async (project: ScientistProject) => {
    try {
      await portalApi.updateProject(project.id, { progress: Math.min(100, project.progress + 10) });
      show(`Progress updated for ${project.title}.`);
      projectsResource.reload();
    } catch (requestError) {
      show(requestError instanceof Error ? requestError.message : "Project progress could not be updated.", "error");
    }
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
        description="A workspace for principal investigators and collaborating scientists using ISSDC mission data."
        actions={
          <>
            <button type="button" onClick={() => setMode((value) => (value === "project" ? null : "project"))} className="btn-teal py-2 text-[11.5px]">
              {mode === "project" ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {mode === "project" ? "Close form" : "New project"}
            </button>
            <button type="button" onClick={() => setMode((value) => (value === "request" ? null : "request"))} className="btn-ghost py-2 text-[11.5px]">
              {mode === "request" ? <X className="h-3.5 w-3.5" /> : <Database className="h-3.5 w-3.5" />}
              {mode === "request" ? "Close form" : "Request data"}
            </button>
          </>
        }
        aside={<SessionHint signedIn={Boolean(session)} role={session ? ROLE_LABELS[session.role] : "Guest"} />}
      />

      {notice && <RecordNotice message={notice} tone={tone} onDismiss={clear} />}
      {(projectsResource.error || requestsResource.error) && (
        <InlineNotice tone="warning" className="mb-4">
          {projectsResource.error || requestsResource.error}{" "}
          <button type="button" onClick={reloadAll} className="underline underline-offset-2">
            Try again
          </button>
        </InlineNotice>
      )}

      {mode === "project" && (
        <form onSubmit={createProject} className="mb-4 rounded-2xl border border-teal-400/20 bg-teal-500/[0.06] p-4">
          <p className="font-site text-[13px] font-semibold text-white">Create a research project</p>
          <p className="mt-0.5 text-[10px] text-slate-500">The project is stored in your account and linked to a mission.</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-[1.5fr_1fr]">
            <div>
              <label htmlFor="project-title" className="site-label">
                Project title
              </label>
              <input
                id="project-title"
                value={projectForm.title}
                onChange={(event) => setProjectForm((current) => ({ ...current, title: event.target.value }))}
                className="site-input-dark text-[11.5px]"
                placeholder="e.g. Lunar regolith composition study"
              />
            </div>
            <div>
              <label htmlFor="project-mission" className="site-label">
                Mission
              </label>
              <select
                id="project-mission"
                value={projectForm.mission}
                onChange={(event) => setProjectForm((current) => ({ ...current, mission: event.target.value }))}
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
            <div className="sm:col-span-2">
              <label htmlFor="project-description" className="site-label">
                Description
              </label>
              <textarea
                id="project-description"
                value={projectForm.description}
                onChange={(event) => setProjectForm((current) => ({ ...current, description: event.target.value }))}
                rows={2}
                className="site-input-dark resize-y text-[11.5px]"
                placeholder="Science goals, data products and planned outputs…"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button type="submit" disabled={busy} className="btn-teal py-2 text-[11px] disabled:opacity-60">
              <Send className="h-3 w-3" /> {busy ? "Saving…" : "Create project"}
            </button>
          </div>
        </form>
      )}

      {mode === "request" && (
        <form onSubmit={createRequest} className="mb-4 rounded-2xl border border-sci-400/20 bg-sci-500/[0.06] p-4">
          <p className="font-site text-[13px] font-semibold text-white">Submit a data request</p>
          <p className="mt-0.5 text-[10px] text-slate-500">Requests are recorded in your account for scientific review.</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-[1.4fr_1fr]">
            <div>
              <label htmlFor="request-dataset" className="site-label">
                Dataset or product
              </label>
              <input
                id="request-dataset"
                value={requestForm.dataset}
                onChange={(event) => setRequestForm((current) => ({ ...current, dataset: event.target.value }))}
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
                value={requestForm.mission}
                onChange={(event) => setRequestForm((current) => ({ ...current, mission: event.target.value }))}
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
            <div className="sm:col-span-2">
              <label htmlFor="request-purpose" className="site-label">
                Purpose
              </label>
              <textarea
                id="request-purpose"
                value={requestForm.purpose}
                onChange={(event) => setRequestForm((current) => ({ ...current, purpose: event.target.value }))}
                rows={2}
                className="site-input-dark resize-y text-[11.5px]"
                placeholder="Brief scientific justification for the requested products…"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button type="submit" disabled={busy} className="btn-teal py-2 text-[11px] disabled:opacity-60">
              <Send className="h-3 w-3" /> {busy ? "Submitting…" : "Submit request"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<FolderKanban className="h-4 w-4" />}
          label="Active projects"
          value={String(activeProjects)}
          delta={`${projects.length} total`}
          tone="teal"
        />
        <StatCard
          icon={<Database className="h-4 w-4" />}
          label="Data requests"
          value={String(requests.length)}
          delta={`${requests.filter((request) => request.status === "Approved").length} approved`}
          tone="blue"
        />
        <StatCard icon={<Users className="h-4 w-4" />} label="Collaborators" value={String(collaborators)} delta="Across projects" tone="saffron" />
        <StatCard
          icon={<FlaskConical className="h-4 w-4" />}
          label="Proposal status"
          value={application?.status ?? "Not started"}
          delta={application?.id ?? "Application tracking"}
          tone="teal"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <Panel
            id="section-projects"
            className={focus === "projects" ? "ring-2 ring-sci-400/30" : undefined}
            title="Research projects"
            description="Projects linked to archived missions"
          >
            {projects.length === 0 ? (
              <EmptyState
                icon={<FolderKanban className="h-5 w-5" />}
                title="No projects yet"
                description="Create a project to track progress, collaborators and mission context in one place."
                action={
                  <button type="button" onClick={() => setMode("project")} className="btn-teal py-2 text-[11px]">
                    New project
                  </button>
                }
              />
            ) : (
              <div className="space-y-3">
                {projects.map((project) => (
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
                          {project.id} · {project.mission || "Unassigned"} · {project.role}
                        </p>
                      </div>
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] text-slate-400">
                        {project.collaborators} collaborators
                      </span>
                    </div>
                    {project.description && (
                      <p className="mt-2 line-clamp-2 text-[10px] leading-relaxed text-slate-400">{project.description}</p>
                    )}
                    <div className="mt-2.5">
                      <ProgressBar value={project.progress} label="Progress" />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[9px] text-slate-600">
                      <span>Updated {formatDate(project.updated)}</span>
                      <button
                        type="button"
                        onClick={() => advanceProject(project)}
                        disabled={project.progress >= 100}
                        className="text-sci-300 hover:text-white disabled:opacity-40"
                      >
                        {project.progress >= 100 ? "Complete" : "Update progress +10%"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel
            title="Data requests"
            description="Archive access requests and their status"
            action={
              <button type="button" onClick={() => setMode("request")} className="text-[10px] font-semibold text-sci-300 hover:text-white">
                New request
              </button>
            }
          >
            {requests.length === 0 ? (
              <EmptyState
                icon={<Database className="h-5 w-5" />}
                title="No data requests"
                description="Submit a request with a dataset, mission and scientific purpose."
                action={
                  <button type="button" onClick={() => setMode("request")} className="btn-teal py-2 text-[11px]">
                    Request data
                  </button>
                }
              />
            ) : (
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
                        <td className="py-2.5 pr-3 text-[10px] text-slate-400">{request.mission || "—"}</td>
                        <td className="py-2.5 pr-3 font-mono text-[9px] text-slate-500">{formatDate(request.requested)}</td>
                        <td className="py-2.5 text-right">
                          <StatusPill tone={statusTone(request.status)}>{request.status}</StatusPill>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Project team" description="Collaborator counts recorded on your projects">
            {projects.length === 0 ? (
              <p className="py-3 text-center text-[10px] text-slate-500">No project team yet.</p>
            ) : (
              <div className="space-y-2">
                {projects.map((project) => (
                  <div key={project.id} className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-white/[0.03]">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-sci-400/25 bg-sci-500/10 font-mono text-[9px] text-sci-200">
                      {project.collaborators}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[10.5px] font-semibold text-slate-200">{project.title}</p>
                      <p className="text-[9px] text-slate-500">
                        {project.collaborators} collaborator{project.collaborators === 1 ? "" : "s"} · {project.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-3 text-[9px] leading-relaxed text-slate-600">
              Collaborator counts are part of each project record. Contact the mission team to change membership.
            </p>
          </Panel>

          <Panel title="Proposal snapshot" description={application ? application.id : "No application on file"}>
            {application ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] text-slate-300">{application.programme}</span>
                  <StatusPill tone={statusTone(application.status)}>{application.status}</StatusPill>
                </div>
                <div className="mt-3">
                  <ProgressBar
                    value={Math.round(((application.stageIndex + 1) / Math.max(1, application.stages.length)) * 100)}
                    label="Onboarding"
                  />
                </div>
                <div className="mt-3 space-y-1.5 text-[9.5px] text-slate-500">
                  {application.stages.slice(0, 3).map((stage) => (
                    <p key={stage.label} className="flex items-center gap-1.5">
                      {stage.state === "complete" ? (
                        <CheckCircle2 className="h-3 w-3 text-teal-300" />
                      ) : (
                        <Clock className="h-3 w-3 text-sci-300" />
                      )}
                      {stage.label}
                    </p>
                  ))}
                </div>
                <Link to="/portal/applications" className="site-link-arrow mt-3 text-[10px]">
                  Full timeline <ArrowRight className="h-3 w-3" />
                </Link>
              </>
            ) : (
              <>
                <p className="text-[10px] leading-relaxed text-slate-500">
                  Submit a collaboration application to track scientific review and data access approval.
                </p>
                <Link to="/portal/applications" className="btn-ghost mt-3 py-1.5 text-[10px]">
                  Start application
                </Link>
              </>
            )}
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
        </div>
      </div>
    </div>
  );
}
