import type {
  ActivityRecord,
  AuthorSubmission,
  ContentRecord,
  DataRequest,
  PortalApplication,
  PortalMetrics,
  PortalNotification,
  PortalSummary,
  PortalUser,
  ScientistProject,
  StudentProgress,
} from "../data/portal";
import { api } from "./http";

export type { PortalUser } from "../data/portal";

export const portalApi = {
  summary: () => api<PortalSummary>("/api/portal/summary"),

  applications: (id?: string) =>
    api<PortalApplication[]>(`/api/portal/applications${id ? `?id=${encodeURIComponent(id)}` : ""}`),
  createApplication: (programme: string, details: Record<string, unknown> = {}) =>
    api<PortalApplication>("/api/portal/applications", {
      method: "POST",
      body: { programme, details },
    }),
  updateApplication: (
    id: string,
    body: { status?: string; stageIndex?: number; note?: string },
  ) =>
    api<PortalApplication>(`/api/portal/applications/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body,
    }),

  notifications: () => api<PortalNotification[]>("/api/portal/notifications"),
  markNotificationRead: (id: string) =>
    api<PortalNotification>(`/api/portal/notifications/${encodeURIComponent(id)}/read`, {
      method: "PATCH",
    }),
  markAllNotificationsRead: () =>
    api<{ updated: number }>("/api/portal/notifications/read-all", { method: "POST" }),

  submissions: () => api<AuthorSubmission[]>("/api/portal/submissions"),
  createSubmission: (body: { title: string; type: string; mission: string; abstract?: string }) =>
    api<AuthorSubmission>("/api/portal/submissions", { method: "POST", body }),
  updateSubmission: (
    id: string,
    body: {
      title?: string;
      abstract?: string;
      type?: string;
      mission?: string;
      status?: string;
      reviewers?: number;
    },
  ) =>
    api<AuthorSubmission>(`/api/portal/submissions/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body,
    }),

  projects: () => api<ScientistProject[]>("/api/portal/projects"),
  createProject: (body: { title: string; mission: string; description?: string }) =>
    api<ScientistProject>("/api/portal/projects", { method: "POST", body }),
  updateProject: (
    id: string,
    body: { title?: string; status?: string; progress?: number; collaborators?: number; description?: string },
  ) =>
    api<ScientistProject>(`/api/portal/projects/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body,
    }),

  dataRequests: () => api<DataRequest[]>("/api/portal/data-requests"),
  createDataRequest: (body: { dataset: string; mission: string; purpose?: string }) =>
    api<DataRequest>("/api/portal/data-requests", { method: "POST", body }),
  updateDataRequest: (id: string, body: { status?: string; purpose?: string }) =>
    api<DataRequest>(`/api/portal/data-requests/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body,
    }),

  content: () => api<ContentRecord[]>("/api/portal/content"),
  createContent: (body: {
    title: string;
    type: string;
    status?: ContentRecord["status"];
    mission?: string;
    summary?: string;
    body?: string;
  }) => api<ContentRecord>("/api/portal/content", { method: "POST", body }),
  updateContent: (
    id: string,
    body: Partial<{
      title: string;
      type: string;
      status: ContentRecord["status"];
      mission: string;
      summary: string;
      body: string;
    }>,
  ) =>
    api<ContentRecord>(`/api/portal/content/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body,
    }),
  deleteContent: (id: string) =>
    api<{ deleted: boolean }>(`/api/portal/content/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  users: () => api<PortalUser[]>("/api/portal/users"),
  updateUser: (id: string, body: { role?: string; is_active?: boolean }) =>
    api<PortalUser>(`/api/portal/users/${encodeURIComponent(id)}`, { method: "PATCH", body }),

  activity: () => api<ActivityRecord[]>("/api/portal/activity"),
  metrics: () => api<PortalMetrics>("/api/portal/metrics"),

  learning: () => api<StudentProgress[]>("/api/portal/learning"),
  updateLearning: (pathId: string, progress: number) =>
    api<StudentProgress>(`/api/portal/learning/${encodeURIComponent(pathId)}`, {
      method: "PUT",
      body: { progress },
    }),
};
