import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  PlayCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { LmsAccent, LmsCourseSummary, LmsLevel } from "../../data/lms";
import { cn } from "../../lib/utils";

const ACCENTS: Record<
  LmsAccent,
  { badge: string; ring: string; bar: string; glow: string; icon: string }
> = {
  teal: {
    badge: "border-teal-400/25 bg-teal-400/10 text-teal-200",
    ring: "hover:border-teal-300/35",
    bar: "from-teal-500 to-teal-300",
    glow: "group-hover:shadow-[0_24px_70px_-28px_rgba(45,212,191,0.35)]",
    icon: "text-teal-300",
  },
  blue: {
    badge: "border-sci-400/25 bg-sci-400/10 text-sci-200",
    ring: "hover:border-sci-300/35",
    bar: "from-sci-500 to-sci-300",
    glow: "group-hover:shadow-[0_24px_70px_-28px_rgba(56,189,248,0.35)]",
    icon: "text-sci-300",
  },
  saffron: {
    badge: "border-saffron-400/25 bg-saffron-400/10 text-saffron-200",
    ring: "hover:border-saffron-300/35",
    bar: "from-saffron-500 to-saffron-300",
    glow: "group-hover:shadow-[0_24px_70px_-28px_rgba(251,191,36,0.3)]",
    icon: "text-saffron-300",
  },
};

export function LevelPill({ level, accent = "teal" }: { level: LmsLevel; accent?: LmsAccent }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em]",
        ACCENTS[accent].badge,
      )}
    >
      {level}
    </span>
  );
}

export type CourseCardCourse = Pick<
  LmsCourseSummary,
  "slug" | "title" | "subtitle" | "level" | "duration" | "category" | "accent" | "image" | "instructor"
> &
  Partial<Pick<LmsCourseSummary, "moduleCount" | "lessonCount" | "learners" | "featured" | "minutes">>;

export function CourseCard({
  course,
  progress,
  enrolled = false,
  compact = false,
}: {
  course: CourseCardCourse;
  progress?: number;
  enrolled?: boolean;
  compact?: boolean;
}) {
  const accent = ACCENTS[course.accent] ?? ACCENTS.teal;
  const safeProgress = Math.min(100, Math.max(0, progress ?? 0));
  const completed = safeProgress >= 100;

  return (
    <Link
      to={`/gyaan/${course.slug}`}
      className={cn(
        "group site-panel card-hover flex h-full flex-col overflow-hidden",
        accent.ring,
        accent.glow,
      )}
    >
      <div className={cn("relative overflow-hidden", compact ? "aspect-[16/7]" : "aspect-[16/9]")}>
        <img
          src={course.image}
          alt=""
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#04101d] via-[#04101d]/20 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <LevelPill level={course.level} accent={course.accent} />
          {course.featured && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-white/90 backdrop-blur">
              <Sparkles className="h-2.5 w-2.5" /> Featured
            </span>
          )}
        </div>
        <span className="absolute bottom-2.5 left-3 rounded-full border border-white/10 bg-black/40 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.13em] text-slate-200 backdrop-blur">
          {course.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-site text-[16px] font-semibold leading-snug text-white transition-colors group-hover:text-teal-100">
          {course.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-slate-400">
          {course.subtitle || course.title}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[9.5px] text-slate-500">
          {course.moduleCount != null && (
            <span className="flex items-center gap-1">
              <Layers className="h-3 w-3" /> {course.moduleCount} modules
            </span>
          )}
          {course.lessonCount != null && (
            <span className="flex items-center gap-1">
              <BookOpen className="h-3 w-3" /> {course.lessonCount} lessons
            </span>
          )}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {course.duration}
          </span>
          {course.learners != null && course.learners > 0 && (
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" /> {course.learners}
            </span>
          )}
        </div>

        {enrolled && (
          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between text-[9px]">
              <span className="flex items-center gap-1 text-slate-400">
                {completed ? <CheckCircle2 className="h-3 w-3 text-teal-300" /> : <PlayCircle className="h-3 w-3 text-teal-300" />}
                {completed ? "Course completed" : "Continue learning"}
              </span>
              <span className="font-mono text-slate-500">{safeProgress}%</span>
            </div>
            <div className="metric-track">
              <div
                className={cn("metric-fill bg-gradient-to-r", accent.bar)}
                style={{ width: `${safeProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="truncate text-[9px] text-slate-600">{course.instructor}</span>
          <span className={cn("flex items-center gap-1 text-[10px] font-semibold", accent.icon)}>
            {enrolled ? (completed ? "Review" : "Continue") : "View course"}
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
