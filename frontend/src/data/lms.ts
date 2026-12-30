/** Shared types for the GYAAN learning portal. */

export type LmsLevel = "Foundation" | "Intermediate" | "Advanced";
export type LmsAccent = "blue" | "teal" | "saffron";

export interface LmsCourseSummary {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  level: LmsLevel;
  duration: string;
  category: string;
  accent: LmsAccent;
  image: string;
  instructor: string;
  featured: boolean;
  moduleCount: number;
  lessonCount: number;
  minutes: number;
  missionSlugs: string[];
  learners: number;
  assessmentCount: number;
  passScore: number;
}

export interface LmsLessonMeta {
  slug: string;
  title: string;
  summary: string;
  kind: string;
  durationMinutes: number;
}

export interface LmsModule {
  slug: string;
  title: string;
  summary: string;
  lessonCount: number;
  lessons: LmsLessonMeta[];
}

export interface LmsAssessmentQuestion {
  question: string;
  options: string[];
}

export interface LmsCourseDetail extends LmsCourseSummary {
  outcomes: string[];
  prerequisites: string[];
  modules: LmsModule[];
  assessment: LmsAssessmentQuestion[];
  missions: { slug: string; name: string; shortName: string }[];
}

export interface LmsLessonSection {
  heading: string;
  body: string[];
}

export interface LmsLessonResource {
  label: string;
  url: string;
}

export interface LmsLesson {
  slug: string;
  title: string;
  summary: string;
  kind: string;
  durationMinutes: number;
  sections: LmsLessonSection[];
  keyPoints: string[];
  resources: LmsLessonResource[];
}

export interface LmsLessonDetail {
  course: Pick<LmsCourseSummary, "slug" | "title" | "level" | "duration" | "category" | "accent">;
  module: { slug: string; title: string };
  lesson: LmsLesson;
  position: number;
  totalLessons: number;
  prev: LmsLessonMeta | null;
  next: LmsLessonMeta | null;
}

export interface LmsCertificate {
  id: string;
  code: string;
  courseSlug: string;
  courseTitle: string;
  issuedAt: string;
}

export interface LmsCertificateDetail extends LmsCertificate {
  learnerName: string;
  learnerEmail: string;
  courseLevel: string;
  courseDuration: string;
  instructor: string;
  certificateId: string;
  courseDescription: string;
}

export interface LmsEnrollment {
  course: Pick<
    LmsCourseSummary,
    | "slug"
    | "title"
    | "subtitle"
    | "level"
    | "duration"
    | "category"
    | "accent"
    | "image"
    | "instructor"
    | "moduleCount"
    | "lessonCount"
  >;
  status: "Active" | "Completed";
  progress: number;
  completedLessons: number;
  totalLessons: number;
  lastLesson: { slug: string; title: string } | null;
  enrolledAt: string;
  lastAccessedAt: string;
  completedAt: string;
  bestScore: number | null;
  passedAssessment: boolean;
  certificate: LmsCertificate | null;
}

export interface LmsCourseState {
  enrolled: boolean;
  enrollment: LmsEnrollment | null;
  progress: number;
  completedLessonIds: string[];
  bookmarks: string[];
  notes: Record<string, string>;
  certificate: LmsCertificate | null;
  bestScore: number | null;
  passedAssessment: boolean;
  passScore: number;
  allLessonsComplete: boolean;
}

export interface LmsAssessmentResult {
  score: number;
  passed: boolean;
  passScore: number;
  correctCount: number;
  total: number;
  results: {
    question: string;
    options: string[];
    selected: number;
    correctIndex: number;
    correct: boolean;
    explanation: string;
  }[];
  certificate: LmsCertificate | null;
  allLessonsComplete: boolean;
  progress: number;
  completedLessonIds: string[];
  enrollment: LmsEnrollment | null;
}

export interface LmsActivity {
  lessonSlug: string;
  lessonTitle: string;
  courseSlug: string;
  courseTitle: string;
  completedAt: string;
}

export interface LmsBookmark {
  lessonSlug: string;
  lessonTitle: string;
  courseSlug: string;
  courseTitle: string;
  note: string;
}

export interface LmsDashboard {
  stats: {
    enrolled: number;
    inProgress: number;
    completed: number;
    lessonsCompleted: number;
    minutesLearned: number;
    certificates: number;
    streak: number;
  };
  enrollments: LmsEnrollment[];
  continueLearning: LmsEnrollment[];
  recommended: Pick<
    LmsCourseSummary,
    "slug" | "title" | "subtitle" | "level" | "duration" | "category" | "accent" | "image" | "lessonCount"
  >[];
  recentActivity: LmsActivity[];
  bookmarks: LmsBookmark[];
  weekly: { date: string; label: string; count: number }[];
  certificates: LmsCertificate[];
}
