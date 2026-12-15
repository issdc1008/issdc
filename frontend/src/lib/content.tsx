import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  Announcement,
  ArchiveDocument,
  LearningPath,
  Mission,
  Publication,
  SiteEvent,
} from "../data/site";
import { api } from "./http";

interface ContentState {
  missions: Mission[];
  events: SiteEvent[];
  documents: ArchiveDocument[];
  publications: Publication[];
  announcements: Announcement[];
  learningPaths: LearningPath[];
  loading: boolean;
  error: string;
  refresh: () => void;
}

const EMPTY: Omit<ContentState, "refresh"> = {
  missions: [],
  events: [],
  documents: [],
  publications: [],
  announcements: [],
  learningPaths: [],
  loading: true,
  error: "",
};

let cached: Omit<ContentState, "refresh"> | null = null;

interface MissionRow extends Mission {}
interface EventRow {
  id: string;
  title: string;
  summary: string;
  category: string;
  date: string;
  url: string;
}
interface DocumentRow extends ArchiveDocument {}
interface PublicationRow {
  id: string;
  title: string;
  venue: string;
  year: number;
  mission: string;
  type: string;
  summary: string;
  url: string;
}
interface AnnouncementRow {
  id: string;
  title: string;
  summary: string;
  category: string;
  date: string;
  href: string;
  url: string;
}
interface LearningPathRow {
  id: string;
  title: string;
  level: string;
  duration: string;
  description: string;
  modules: string[];
  missionSlugs: string[];
  accent: string;
}

const ANNOUNCEMENT_CATEGORIES = new Set(["Data release", "Portal update", "Mission", "Preview"]);
const ACCENTS = new Set(["blue", "teal", "saffron"]);

async function loadContent(): Promise<Omit<ContentState, "refresh">> {
  const [missions, events, documents, publications, announcements, learningPaths] =
    await Promise.all([
      api<MissionRow[]>("/api/content/missions"),
      api<EventRow[]>("/api/content/events"),
      api<DocumentRow[]>("/api/content/documents"),
      api<PublicationRow[]>("/api/content/publications"),
      api<AnnouncementRow[]>("/api/content/announcements"),
      api<LearningPathRow[]>("/api/content/learning-paths"),
    ]);

  return {
    missions,
    events: events.map((row) => ({
      id: row.id,
      title: row.title,
      summary: row.summary,
      date: row.date,
      category:
        row.category === "Data release" ? "Data release" : ("Announcement" as SiteEvent["category"]),
      source: "Official ISSDC announcement",
      url: row.url,
    })),
    documents,
    publications: publications.map((row) => ({
      ...row,
      year: String(row.year || ""),
      type: (["Research paper", "Conference paper", "Technical note"].includes(row.type)
        ? row.type
        : "Research paper") as Publication["type"],
    })),
    announcements: announcements.map((row) => ({
      id: row.id,
      title: row.title,
      summary: row.summary,
      date: row.date,
      category: (ANNOUNCEMENT_CATEGORIES.has(row.category)
        ? row.category
        : "Mission") as Announcement["category"],
      href: row.href || row.url,
      source: "Official ISSDC announcement",
    })),
    learningPaths: learningPaths.map((row) => ({
      ...row,
      level: (["Foundation", "Intermediate", "Advanced"].includes(row.level)
        ? row.level
        : "Foundation") as LearningPath["level"],
      accent: (ACCENTS.has(row.accent) ? row.accent : "teal") as LearningPath["accent"],
    })),
    loading: false,
    error: "",
  };
}

const ContentContext = createContext<ContentState | null>(null);

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<ContentState, "refresh">>(cached ?? EMPTY);

  const refresh = useCallback(() => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    loadContent()
      .then((next) => {
        cached = next;
        setState(next);
      })
      .catch((error: Error) => {
        setState((current) => ({
          ...current,
          loading: false,
          error: error.message || "Content could not be loaded.",
        }));
      });
  }, []);

  useEffect(() => {
    if (!cached) refresh();
  }, [refresh]);

  const value = useMemo<ContentState>(() => ({ ...state, refresh }), [state, refresh]);
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useSiteContent(): ContentState {
  const context = useContext(ContentContext);
  if (!context) throw new Error("useSiteContent must be used inside SiteContentProvider");
  return context;
}
