export type SearchGroup =
  | "Pages"
  | "Missions"
  | "Learning"
  | "News"
  | "Events"
  | "Documents"
  | "Publications"
  | "Portal";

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
    description: "Self-paced space-science courses, official readings, saved progress and certificates.",
    group: "Pages",
    href: "/gyaan",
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
    title: "Events & Updates",
    description: "Official releases, mission notes and archive updates with source links.",
    group: "Pages",
    href: "/events",
  },
  {
    id: "page-documents",
    title: "Document Archive",
    description: "Search mission brochures, payload handbooks, data guides and papers.",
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
];

const PORTAL_RECORDS: SearchRecord[] = [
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
    id: "portal-learning",
    title: "My learning",
    description: "Enrolled GYAAN courses, progress, bookmarks, notes and certificates.",
    group: "Portal",
    href: "/portal/learning",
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
    description: "Create, review and publish portal content.",
    group: "Portal",
    href: "/portal/content",
  },
  {
    id: "portal-login",
    title: "Sign in",
    description: "Sign in to the student, author, scientist and administrator portals.",
    group: "Portal",
    href: "/login",
  },
  {
    id: "portal-register",
    title: "Create an account",
    description: "Registration with role selection and application tracking.",
    group: "Portal",
    href: "/register",
  },
];

export const STATIC_RECORDS: SearchRecord[] = [...PAGE_RECORDS, ...PORTAL_RECORDS];

const GROUP_WEIGHT: Record<SearchGroup, number> = {
  Pages: 6,
  Missions: 5,
  Learning: 5,
  News: 4,
  Events: 3,
  Documents: 4,
  Publications: 3,
  Portal: 5,
};

function score(record: SearchRecord, query: string): number {
  const title = record.title.toLowerCase();
  const description = record.description.toLowerCase();
  const meta = (record.meta ?? "").toLowerCase();
  let value = 0;
  if (title === query) value += 100;
  if (title.startsWith(query)) value += 60;
  if (title.includes(query)) value += 35;
  if (description.includes(query)) value += 10;
  if (meta.includes(query)) value += 6;
  for (const token of query.split(/\s+/).filter(Boolean)) {
    if (token.length < 2) continue;
    if (title.includes(token)) value += 14;
    if (description.includes(token)) value += 5;
    if (meta.includes(token)) value += 3;
  }
  return value;
}

export function searchStatic(query: string): SearchRecord[] {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  return STATIC_RECORDS.map((record) => ({ record, value: score(record, term) }))
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value || GROUP_WEIGHT[b.record.group] - GROUP_WEIGHT[a.record.group])
    .map((entry) => entry.record);
}

interface ApiSearchResponse {
  query: string;
  total: number;
  groups: Record<
    string,
    { title: string; description: string; href: string; external?: boolean }[]
  >;
}

const API_GROUPS: Record<string, SearchGroup> = {
  Missions: "Missions",
  Learning: "Learning",
  News: "News",
  Events: "Events",
  Documents: "Documents",
  Publications: "Publications",
};

export async function searchRecords(query: string, limit = 40): Promise<SearchRecord[]> {
  const term = query.trim();
  if (!term) return [];

  const staticMatches = searchStatic(term);
  let remote: SearchRecord[] = [];
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, {
      headers: { Accept: "application/json" },
      credentials: "same-origin",
    });
    if (response.ok) {
      const data = (await response.json()) as ApiSearchResponse;
      for (const [group, items] of Object.entries(data.groups || {})) {
        const mapped = API_GROUPS[group];
        if (!mapped) continue;
        items.forEach((item, index) => {
          remote.push({
            id: `${group.toLowerCase()}-${index}-${item.href}`,
            title: item.title,
            description: item.description,
            group: mapped,
            href: item.href,
            external: item.external,
          });
        });
      }
    }
  } catch {
    // Return local page matches if the API cannot be reached.
  }

  const seen = new Set<string>();
  return [...staticMatches, ...remote]
    .filter((record) => {
      const key = `${record.group}:${record.href}:${record.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => GROUP_WEIGHT[b.group] - GROUP_WEIGHT[a.group])
    .slice(0, limit);
}
