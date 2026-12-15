import type {
  LmsAssessmentResult,
  LmsCertificate,
  LmsCertificateDetail,
  LmsCourseDetail,
  LmsCourseState,
  LmsCourseSummary,
  LmsDashboard,
  LmsEnrollment,
  LmsLessonDetail,
} from "../data/lms";
import { api } from "./http";

export const lmsApi = {
  courses: () => api<LmsCourseSummary[]>("/api/lms/courses"),
  course: (slug: string) => api<LmsCourseDetail>(`/api/lms/courses/${encodeURIComponent(slug)}`),
  lesson: (courseSlug: string, lessonSlug: string) =>
    api<LmsLessonDetail>(
      `/api/lms/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(lessonSlug)}`,
    ),

  dashboard: () => api<LmsDashboard>("/api/portal/lms/dashboard"),
  state: (courseSlug: string, lesson?: string) =>
    api<LmsCourseState>(
      `/api/portal/lms/courses/${encodeURIComponent(courseSlug)}/state${
        lesson ? `?lesson=${encodeURIComponent(lesson)}` : ""
      }`,
    ),
  enroll: (courseSlug: string) =>
    api<LmsEnrollment>(`/api/portal/lms/courses/${encodeURIComponent(courseSlug)}/enroll`, {
      method: "POST",
    }),
  setCompleted: (courseSlug: string, lessonSlug: string, completed: boolean) =>
    api<LmsCourseState & { lessonSlug: string; completed: boolean }>(
      `/api/portal/lms/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(
        lessonSlug,
      )}/complete`,
      { method: "PUT", body: { completed } },
    ),
  setBookmark: (courseSlug: string, lessonSlug: string, bookmarked: boolean) =>
    api<{ lessonSlug: string; bookmarked: boolean }>(
      `/api/portal/lms/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(
        lessonSlug,
      )}/bookmark`,
      { method: "PUT", body: { bookmarked } },
    ),
  saveNote: (courseSlug: string, lessonSlug: string, body: string) =>
    api<{ lessonSlug: string; body: string }>(
      `/api/portal/lms/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(
        lessonSlug,
      )}/note`,
      { method: "PUT", body: { body } },
    ),
  submitAssessment: (courseSlug: string, answers: number[]) =>
    api<LmsAssessmentResult>(`/api/portal/lms/courses/${encodeURIComponent(courseSlug)}/assessment`, {
      method: "POST",
      body: { answers },
    }),

  certificates: () => api<LmsCertificate[]>("/api/portal/lms/certificates"),
  certificate: (id: string) =>
    api<LmsCertificateDetail>(`/api/portal/lms/certificates/${encodeURIComponent(id)}`),
};
