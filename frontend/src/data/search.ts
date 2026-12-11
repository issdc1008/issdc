import { ANNOUNCEMENTS, DOCUMENTS, EVENTS, MISSIONS, PUBLICATIONS } from "./site";

export type SearchGroup = "Pages" | "Missions" | "Updates" | "Documents" | "Publications" | "Events" | "Portal";

export interface SearchRecord {
  id: string;
  title: string;
  description: string;
  group: SearchGroup;
  href: string;
  external?: boolean;
  meta?: string;
}

const PAGE_RECORDS: SearchRecord[] = [
  {
    id: "page-home",
    title: "Home",
    description: "India's space science data — missions, archives, learning and research.",
    group: "Pages",
    href: "/",
  },
  {
    id: "page-about",
    title: "About ISSDC",
    description: "Mandate, location, archive architecture and the ingest–process–archive–disseminate lifecycle.",
    group: "Pages",
    href: "/about",
  },
  {
    id: "page-missions",
    title: "Missions",
    description: "Browse the lunar, planetary, astronomy, solar and Earth-science missions archived at ISSDC.",
    group: "Pages",
    href: "/missions",
  },
  {
    id: "page-data",
    title: "Data & Services",
    description: "PRADAN, ISDA, mission browsers, data products, access steps and standards.",
    group: "Pages",
    href: "/data",
  },
  {
    id: "page-gyaan",
    title: "GYAAN — Student Learning Portal",
    description: "Guided learning pathways, mission explainers and classroom resources. Sign in as a student.",
    group: "Pages",
    href: "/login?role=student",
  },
  {
    id: "page-vigyaan",
    title: "VIGYAAN — Scientific Publication Portal",
    description: "Browse publications, prepare a manuscript and follow the review workflow. Sign in as an author.",
    group: "Pages",
    href: "/login?role=author",
  },
  {
    id: "page-research",
    title: "Research & Collaboration",
    description: "Research themes, collaboration pathways, proposals and data access. Sign in as a scientist.",
    group: "Pages",
    href: "/login?role=scientist",
  },
  {
    id: "page-news",
    title: "News & Announcements",
    description: "Official ISSDC data releases and mission announcements with source links.",
    group: "Pages",
    href: "/news",
  },
  {
    id: "page-events",
    title: "Events & Webinars",
    description: "Sample workshops, webinars and author clinics for the portal concept.",
    group: "Pages",
    href: "/events",
  },
  {
    id: "page-documents",
    title: "Document Archive",
    description: "Search official mission brochures, payload handbooks, data guides and papers.",
    group: "Pages",
    href: "/documents",
  },
  {
    id: "page-contact",
    title: "Contact & Help",
    description: "ISSDC address, contact directory and frequently asked questions.",
    group: "Pages",
    href: "/contact",
  },
  {
    id: "page-assistant",
    title: "Chat ISSDC",
    description: "Ask questions about ISSDC data, missions and the portal. Grounded in official sources.",
    group: "Pages",
    href: "/assistant",
  },
  {
    id: "portal-student",
    title: "Student dashboard",
    description: "Application status, learning progress and recommendations.",
    group: "Portal",
    href: "/portal/student",
  },
  {
    id: "portal-author",
    title: "Author dashboard",
    description: "Manuscript submissions, review status and publication metrics.",
    group: "Portal",
    href: "/portal/author",
  },
  {
    id: "portal-scientist",
    title: "Scientist collaboration dashboard",
    description: "Projects, data requests, proposals and collaborators.",
    group: "Portal",
    href: "/portal/scientist",
  },
  {
    id: "portal-admin",
    title: "Administration dashboard",
    description: "Content queue, users, activity and portal health.",
    group: "Portal",
    href: "/portal/admin",
  },
  {
    id: "portal-tracking",
    title: "Application tracking",
    description: "Track a GYAAN, VIGYAAN or collaboration application by ID.",
    group: "Portal",
    href: "/portal/applications",
  },
  {
    id: "portal-notifications",
    title: "Notification centre",
    description: "Portal updates, review outcomes, data requests and events.",
    group: "Portal",
    href: "/portal/notifications",
  },
  {
    id: "portal-content",
    title: "Content management",
    description: "Create, review and publish portal content in a frontend-only CMS demo.",
    group: "Portal",
    href: "/portal/content",
  },
  {
    id: "portal-login",
    title: "Sign in",
    description: "Demo sign-in for the student, author, scientist and administrator portals.",
    group: "Portal",
    href: "/login",
  },
  {
    id: "portal-register",
    title: "Create an account",
    description: "Demo registration with role selection and application tracking.",
    group: "Portal",
    href: "/register",
  },
];

export const SEARCH_INDEX: SearchRecord[] = [
  ...PAGE_RECORDS,
  ...MISSIONS.map<SearchRecord>((mission) => ({
    id: `mission-${mission.slug}`,
    title: mission.name,
    description: mission.summary,
    group: "Missions",
    href: `/missions/${mission.slug}`,
    meta: mission.category,
  })),
  ...ANNOUNCEMENTS.map<SearchRecord>((item) => ({
    id: `news-${item.id}`,
    title: item.title,
    description: item.summary,
    group: "Updates",
    href: item.href,
    external: item.href.startsWith("http"),
    meta: item.sample ? "Sample" : item.category,
  })),
  ...DOCUMENTS.map<SearchRecord>((doc) => ({
    id: `doc-${doc.id}`,
    title: doc.title,
    description: doc.description,
    group: "Documents",
    href: doc.url,
    external: true,
    meta: doc.mission,
  })),
  ...PUBLICATIONS.map<SearchRecord>((paper) => ({
    id: `paper-${paper.id}`,
    title: paper.title,
    description: paper.summary,
    group: "Publications",
    href: paper.url ?? "/vigyaan",
    external: Boolean(paper.url),
    meta: [paper.venue, paper.year].filter(Boolean).join(" · "),
  })),
  ...EVENTS.map<SearchRecord>((event) => ({
    id: `event-${event.id}`,
    title: event.title,
    description: event.summary,
    group: "Events",
    href: "/events",
    meta: `${event.source} · ${event.category}`,
  })),
];

const GROUP_WEIGHT: Record<SearchGroup, number> = {
  Pages: 4,
  Missions: 6,
  Updates: 5,
  Documents: 5,
  Publications: 4,
  Events: 3,
  Portal: 3,
};

export function searchRecords(query: string, limit = 24): SearchRecord[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);

  const scored = SEARCH_INDEX.map((record) => {
    const title = record.title.toLowerCase();
    const description = record.description.toLowerCase();
    const meta = (record.meta ?? "").toLowerCase();
    let score = 0;

    if (title === q) score += 100;
    if (title.startsWith(q)) score += 50;
    if (title.includes(q)) score += 30;
    if (description.includes(q)) score += 8;
    if (meta.includes(q)) score += 6;

    for (const token of tokens) {
      if (title.includes(token)) score += 12;
      if (description.includes(token)) score += 3;
      if (meta.includes(token)) score += 2;
    }

    score += GROUP_WEIGHT[record.group];
    return { record, score };
  })
    .filter((entry) => entry.score > GROUP_WEIGHT[entry.record.group])
    .sort((a, b) => b.score - a.score || a.record.title.localeCompare(b.record.title));

  return scored.slice(0, limit).map((entry) => entry.record);
}
