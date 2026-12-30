/** Shared types for the server-backed ISSDC portal. */

export type PortalRole = "student" | "author" | "scientist" | "admin";

export interface ApplicationStage {
  label: string;
  detail: string;
  date: string;
  state: "complete" | "current" | "upcoming";
}

export interface PortalApplication {
  id: string;
  programme: string;
  role: string;
  submitted: string;
  status: string;
  stageIndex: number;
  stages: ApplicationStage[];
  details?: Record<string, unknown>;
}

export interface StudentProgress {
  pathId: string;
  progress: number;
}

export interface AuthorSubmission {
  id: string;
  title: string;
  type: string;
  mission: string;
  abstract?: string;
  submitted: string;
  status: string;
  reviewers: number;
  lastUpdate: string;
  author?: string;
  authorEmail?: string;
  authorAffiliation?: string;
}

export interface ScientistProject {
  id: string;
  title: string;
  mission: string;
  role: string;
  status: string;
  collaborators: number;
  progress: number;
  description?: string;
  updated: string;
}

export interface DataRequest {
  id: string;
  dataset: string;
  mission: string;
  purpose?: string;
  requested: string;
  status: string;
}

export type NotificationKind = "application" | "data" | "publication" | "event" | "system";

export interface PortalNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  kind: NotificationKind;
  unread: boolean;
  href: string;
}

export interface ContentRecord {
  id: string;
  title: string;
  type: string;
  status: "Draft" | "In review" | "Published" | "Archived";
  owner: string;
  mission: string;
  summary: string;
  body?: string;
  updated: string;
}

export interface PortalUser {
  id: string;
  email: string;
  name: string;
  role: PortalRole;
  affiliation: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface ActivityRecord {
  id: number;
  actor: string;
  action: string;
  detail: string;
  time: string;
}

export interface WeeklyActivity {
  day: string;
  value: number;
}

export interface PortalMetrics {
  users: number;
  applications: number;
  submissions: number;
  content: number;
  openReviews: number;
  submissionReviews?: number;
  weekly: WeeklyActivity[];
}

export interface PortalSummary {
  role: PortalRole;
  unread: number;
  recentNotifications: PortalNotification[];
  application?: PortalApplication | null;
  learning?: StudentProgress[];
  submissionCounts?: Record<string, number>;
  projectCounts?: Record<string, number>;
  dataRequestCount?: number;
  admin?: {
    users: number;
    applications: number;
    submissions: number;
    content: number;
  };
}
