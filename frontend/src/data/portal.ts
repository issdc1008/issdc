/**
 * Frontend-only mock data for the portal interfaces.
 * No server, database or real authentication is involved.
 */

export type PortalRole = "student" | "author" | "scientist" | "admin";

export interface ApplicationStage {
  label: string;
  detail: string;
  date: string;
  state: "complete" | "current" | "upcoming";
}

export interface DemoApplication {
  id: string;
  programme: string;
  role: string;
  submitted: string;
  status: "Under review" | "Action required" | "Shortlisted" | "Submitted";
  stageIndex: number;
  stages: ApplicationStage[];
}

export const APPLICATIONS: DemoApplication[] = [
  {
    id: "ISSDC-2026-0142",
    programme: "GYAAN Student Research Internship",
    role: "Student",
    submitted: "2026-10-28",
    status: "Under review",
    stageIndex: 1,
    stages: [
      {
        label: "Application submitted",
        detail: "Your application and supporting documents were received.",
        date: "28 Oct 2026",
        state: "complete",
      },
      {
        label: "Eligibility review",
        detail: "The academic details and statement of purpose are being reviewed.",
        date: "In progress",
        state: "current",
      },
      {
        label: "Mentor matching",
        detail: "Shortlisted candidates are matched with a research theme and mentor.",
        date: "Expected Dec 2026",
        state: "upcoming",
      },
      {
        label: "Offer and onboarding",
        detail: "Final offers and joining instructions are issued.",
        date: "Expected Jan 2027",
        state: "upcoming",
      },
    ],
  },
  {
    id: "ISSDC-2026-0207",
    programme: "VIGYAAN Author Onboarding",
    role: "Author",
    submitted: "2026-11-02",
    status: "Action required",
    stageIndex: 1,
    stages: [
      {
        label: "Profile created",
        detail: "Author profile and affiliation submitted.",
        date: "2 Nov 2026",
        state: "complete",
      },
      {
        label: "Metadata check",
        detail: "One ORCID-style identifier and the manuscript abstract need attention.",
        date: "Action required",
        state: "current",
      },
      {
        label: "Editorial screening",
        detail: "The submission is checked for scope and completeness.",
        date: "Pending",
        state: "upcoming",
      },
      {
        label: "Peer review",
        detail: "Reviewers are assigned after editorial screening.",
        date: "Pending",
        state: "upcoming",
      },
    ],
  },
  {
    id: "ISSDC-2026-0031",
    programme: "Scientist Collaboration Access",
    role: "Scientist",
    submitted: "2026-09-12",
    status: "Shortlisted",
    stageIndex: 3,
    stages: [
      {
        label: "Request submitted",
        detail: "Collaboration request and research plan received.",
        date: "12 Sep 2026",
        state: "complete",
      },
      {
        label: "Scientific review",
        detail: "The proposed science case was reviewed.",
        date: "30 Sep 2026",
        state: "complete",
      },
      {
        label: "Data access approval",
        detail: "Access to the requested archive products was approved.",
        date: "9 Oct 2026",
        state: "complete",
      },
      {
        label: "Onboarding",
        detail: "Workspace activation is being completed.",
        date: "In progress",
        state: "current",
      },
    ],
  },
];

export interface StudentProgress {
  pathId: string;
  progress: number;
}

export const STUDENT_PROGRESS: StudentProgress[] = [
  { pathId: "lunar-exploration", progress: 68 },
  { pathId: "astronomy", progress: 42 },
  { pathId: "earth-climate", progress: 15 },
];

export const STUDENT_RECOMMENDATIONS = [
  {
    title: "Chandrayaan-3: landing site and instruments",
    type: "Mission explainer",
    minutes: 12,
    href: "/missions/chandrayaan-3",
  },
  {
    title: "How to read a PDS data label",
    type: "Data literacy",
    minutes: 18,
    href: "/data",
  },
  {
    title: "Ask the assistant about AstroSat",
    type: "AI assisted",
    minutes: 5,
    href: "/portal/assistant",
  },
];

export interface AuthorSubmission {
  id: string;
  title: string;
  type: "Research article" | "Conference paper" | "Technical note";
  mission: string;
  submitted: string;
  status: "Draft" | "In review" | "Revision requested" | "Accepted" | "Published";
  reviewers: number;
  lastUpdate: string;
}

export const AUTHOR_SUBMISSIONS: AuthorSubmission[] = [
  {
    id: "VIG-2026-0084",
    title: "Mineralogical mapping of a lunar highland region using archived hyperspectral data",
    type: "Research article",
    mission: "Chandrayaan-1",
    submitted: "2026-10-18",
    status: "In review",
    reviewers: 2,
    lastUpdate: "2026-11-08",
  },
  {
    id: "VIG-2026-0061",
    title: "A timing study of a black-hole X-ray transient with AstroSat",
    type: "Research article",
    mission: "AstroSat",
    submitted: "2026-09-03",
    status: "Revision requested",
    reviewers: 2,
    lastUpdate: "2026-11-01",
  },
  {
    id: "VIG-2026-0042",
    title: "Notes on archiving level-1 planetary data products",
    type: "Technical note",
    mission: "ISDA",
    submitted: "2026-07-21",
    status: "Accepted",
    reviewers: 1,
    lastUpdate: "2026-10-12",
  },
  {
    id: "VIG-2026-0017",
    title: "Space-weather context for Aditya-L1 observations",
    type: "Conference paper",
    mission: "Aditya-L1",
    submitted: "2026-04-11",
    status: "Published",
    reviewers: 2,
    lastUpdate: "2026-08-30",
  },
];

export interface ScientistProject {
  id: string;
  title: string;
  mission: string;
  role: string;
  status: "Active" | "Awaiting data" | "In review";
  collaborators: number;
  progress: number;
  updated: string;
}

export const SCIENTIST_PROJECTS: ScientistProject[] = [
  {
    id: "PRJ-2026-014",
    title: "Lunar surface composition across the south polar region",
    mission: "Chandrayaan-2",
    role: "Principal investigator",
    status: "Active",
    collaborators: 4,
    progress: 62,
    updated: "2026-11-09",
  },
  {
    id: "PRJ-2026-009",
    title: "Transient X-ray source monitoring with AstroSat",
    mission: "AstroSat",
    role: "Co-investigator",
    status: "Awaiting data",
    collaborators: 6,
    progress: 35,
    updated: "2026-11-05",
  },
  {
    id: "PRJ-2026-003",
    title: "Solar wind and space-weather context from L1",
    mission: "Aditya-L1",
    role: "Collaborator",
    status: "In review",
    collaborators: 3,
    progress: 48,
    updated: "2026-10-28",
  },
];

export const DATA_REQUESTS = [
  {
    id: "DR-2026-118",
    dataset: "Chandrayaan-2 DFSAR level-1 products",
    mission: "Chandrayaan-2",
    requested: "2026-11-04",
    status: "Approved",
  },
  {
    id: "DR-2026-102",
    dataset: "AstroSat LAXPC event files",
    mission: "AstroSat",
    requested: "2026-10-17",
    status: "Processing",
  },
  {
    id: "DR-2026-091",
    dataset: "Aditya-L1 SUIT level-1 images",
    mission: "Aditya-L1",
    requested: "2026-10-02",
    status: "Approved",
  },
];

export type NotificationKind = "application" | "data" | "publication" | "event" | "system";

export interface PortalNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  kind: NotificationKind;
  unread: boolean;
  href: string;
  sample: true;
}

export const NOTIFICATIONS: PortalNotification[] = [
  {
    id: "ntf-1",
    title: "Application moved to eligibility review",
    body: "Your GYAAN student research internship application is now with the review committee.",
    date: "2026-11-10T09:30:00+05:30",
    kind: "application",
    unread: true,
    href: "/portal/applications",
    sample: true,
  },
  {
    id: "ntf-2",
    title: "Data request approved",
    body: "Chandrayaan-2 DFSAR level-1 products have been added to your workspace.",
    date: "2026-11-09T15:10:00+05:30",
    kind: "data",
    unread: true,
    href: "/portal/scientist",
    sample: true,
  },
  {
    id: "ntf-3",
    title: "Revision requested for VIG-2026-0061",
    body: "The editorial team has returned your manuscript with reviewer comments.",
    date: "2026-11-01T12:00:00+05:30",
    kind: "publication",
    unread: true,
    href: "/portal/author",
    sample: true,
  },
  {
    id: "ntf-4",
    title: "GYAAN learning path updated",
    body: "Two new mission explainers were added to the lunar exploration pathway.",
    date: "2026-10-29T10:15:00+05:30",
    kind: "system",
    unread: false,
    href: "/gyaan",
    sample: true,
  },
  {
    id: "ntf-5",
    title: "Portal preview: AstroSat data clinic",
    body: "The sample event calendar now includes an AstroSat data clinic session.",
    date: "2026-10-24T16:40:00+05:30",
    kind: "event",
    unread: false,
    href: "/events",
    sample: true,
  },
];

export interface ContentRecord {
  id: string;
  title: string;
  type: "Mission page" | "Announcement" | "Learning module" | "Event" | "Document";
  status: "Published" | "Draft" | "In review";
  owner: string;
  updated: string;
  mission: string;
  summary: string;
}

export const CONTENT_RECORDS: ContentRecord[] = [
  {
    id: "CNT-101",
    title: "Aditya-L1 mission overview",
    type: "Mission page",
    status: "Published",
    owner: "Science content",
    updated: "2026-11-08",
    mission: "Aditya-L1",
    summary: "Mission overview, payload summary and archive links for Aditya-L1.",
  },
  {
    id: "CNT-102",
    title: "Chandrayaan-3 data release note",
    type: "Announcement",
    status: "Published",
    owner: "Data operations",
    updated: "2026-11-06",
    mission: "Chandrayaan-3",
    summary: "Announcement describing the Chandrayaan-3 data release and access route.",
  },
  {
    id: "CNT-103",
    title: "Understanding PDS labels",
    type: "Learning module",
    status: "In review",
    owner: "GYAAN editorial",
    updated: "2026-11-04",
    mission: "ISDA",
    summary: "An introductory GYAAN module on reading Planetary Data System labels and documentation.",
  },
  {
    id: "CNT-104",
    title: "AstroSat data clinic",
    type: "Event",
    status: "Draft",
    owner: "Outreach",
    updated: "2026-10-30",
    mission: "AstroSat",
    summary: "Sample event entry for an AstroSat data clinic; not yet published.",
  },
  {
    id: "CNT-105",
    title: "XPoSat payload handbook",
    type: "Document",
    status: "Published",
    owner: "Document archive",
    updated: "2026-10-22",
    mission: "XPoSat",
    summary: "Archive entry pointing to the official XPoSat mission brochure.",
  },
  {
    id: "CNT-106",
    title: "VIGYAAN author guidelines",
    type: "Learning module",
    status: "In review",
    owner: "VIGYAAN editorial",
    updated: "2026-10-18",
    mission: "VIGYAAN",
    summary: "Draft author guidelines for the VIGYAAN publication portal concept.",
  },
];

export const ADMIN_STATS = [
  { label: "Content items", value: "128", delta: "+6 this week" },
  { label: "Open reviews", value: "14", delta: "3 due today" },
  { label: "Portal users", value: "2,480", delta: "Demo metric" },
  { label: "Archive documents", value: "25", delta: "Official PDFs indexed" },
];

export const ADMIN_ACTIVITY = [
  { actor: "Science content", action: "published Aditya-L1 mission overview", time: "2 hours ago" },
  { actor: "Data operations", action: "updated the Chandrayaan-3 data release note", time: "5 hours ago" },
  { actor: "GYAAN editorial", action: "submitted a learning module for review", time: "Yesterday" },
  { actor: "VIGYAAN editorial", action: "opened author guidelines for comment", time: "2 days ago" },
];

export const WEEKLY_ACTIVITY = [
  { day: "Mon", value: 38 },
  { day: "Tue", value: 56 },
  { day: "Wed", value: 44 },
  { day: "Thu", value: 72 },
  { day: "Fri", value: 61 },
  { day: "Sat", value: 29 },
  { day: "Sun", value: 18 },
];

export const TRACKING_IDS = APPLICATIONS.map((application) => application.id);

export function findApplication(id: string): DemoApplication | undefined {
  return APPLICATIONS.find((application) => application.id.toLowerCase() === id.trim().toLowerCase());
}
