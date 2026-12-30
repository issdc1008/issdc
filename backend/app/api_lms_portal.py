"""Authenticated GYAAN learning API: enrollment, progress and certificates."""

from __future__ import annotations

from collections import Counter
from datetime import timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .db import (
    AssessmentAttempt,
    Course,
    CourseCertificate,
    CourseEnrollment,
    CourseLesson,
    CourseModule,
    LessonCompletion,
    LessonNote,
    User,
    get_db,
    utcnow,
)
from .deps import require_csrf, require_roles

router = APIRouter(prefix="/api/portal/lms", tags=["learning"])


# ------------------------------------------------------------------- helpers


def _course_query():
    return select(Course).options(
        selectinload(Course.modules).selectinload(CourseModule.lessons)
    )


def _course_or_404(db: Session, slug: str) -> Course:
    course = db.scalar(_course_query().where(Course.slug == slug))
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")
    return course


def _all_lessons(course: Course) -> list[CourseLesson]:
    return [lesson for module in course.modules for lesson in module.lessons]


def _lesson_or_404(course: Course, slug: str) -> CourseLesson:
    lesson = next((item for item in _all_lessons(course) if item.slug == slug), None)
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found.")
    return lesson


def _enrollment(db: Session, user_id: str, course_id: str) -> Optional[CourseEnrollment]:
    return db.scalar(
        select(CourseEnrollment).where(
            CourseEnrollment.user_id == user_id,
            CourseEnrollment.course_id == course_id,
        )
    )


def _ensure_enrollment(db: Session, user_id: str, course: Course) -> CourseEnrollment:
    row = _enrollment(db, user_id, course.id)
    if row is None:
        row = CourseEnrollment(user_id=user_id, course_id=course.id, status="Active")
        db.add(row)
        db.flush()
    return row


def _completed_ids(db: Session, user_id: str, lesson_ids: list[str]) -> set[str]:
    if not lesson_ids:
        return set()
    rows = db.scalars(
        select(LessonCompletion.lesson_id).where(
            LessonCompletion.user_id == user_id,
            LessonCompletion.lesson_id.in_(lesson_ids),
        )
    ).all()
    return set(rows)


def _certificate(db: Session, user_id: str, course_id: str) -> Optional[CourseCertificate]:
    return db.scalar(
        select(CourseCertificate).where(
            CourseCertificate.user_id == user_id,
            CourseCertificate.course_id == course_id,
        )
    )


def _best_attempt(db: Session, user_id: str, course_id: str) -> Optional[AssessmentAttempt]:
    return db.scalar(
        select(AssessmentAttempt)
        .where(
            AssessmentAttempt.user_id == user_id,
            AssessmentAttempt.course_id == course_id,
        )
        .order_by(AssessmentAttempt.score.desc(), AssessmentAttempt.created_at.desc())
        .limit(1)
    )


def _course_progress(
    db: Session, user_id: str, course: Course
) -> tuple[list[CourseLesson], set[str], int, Optional[AssessmentAttempt], Optional[CourseCertificate]]:
    lessons = _all_lessons(course)
    completed = _completed_ids(db, user_id, [lesson.id for lesson in lessons])
    progress = round((len(completed) / len(lessons)) * 100) if lessons else 0
    return lessons, completed, progress, _best_attempt(db, user_id, course.id), _certificate(
        db, user_id, course.id
    )


def _enrollment_out(
    db: Session, enrollment: CourseEnrollment, course: Course
) -> dict:
    lessons, completed, progress, best, certificate = _course_progress(
        db, enrollment.user_id, course
    )
    last_lesson = next(
        (lesson for lesson in lessons if lesson.id == enrollment.last_lesson_id), None
    )
    if last_lesson is None:
        last_lesson = next((lesson for lesson in lessons if lesson.id not in completed), None)
    return {
        "course": {
            "slug": course.slug,
            "title": course.title,
            "subtitle": course.subtitle,
            "level": course.level,
            "duration": course.duration,
            "category": course.category,
            "accent": course.accent,
            "image": course.image,
            "instructor": course.instructor,
            "moduleCount": len(course.modules),
            "lessonCount": len(lessons),
        },
        "status": enrollment.status,
        "progress": progress,
        "completedLessons": len(completed),
        "totalLessons": len(lessons),
        "lastLesson": (
            {"slug": last_lesson.slug, "title": last_lesson.title} if last_lesson else None
        ),
        "enrolledAt": enrollment.enrolled_at.isoformat() if enrollment.enrolled_at else "",
        "lastAccessedAt": (
            enrollment.last_accessed_at.isoformat() if enrollment.last_accessed_at else ""
        ),
        "completedAt": enrollment.completed_at.isoformat() if enrollment.completed_at else "",
        "bestScore": best.score if best else None,
        "passedAssessment": bool(best and best.passed),
        "certificate": _certificate_out(certificate, course) if certificate else None,
    }


def _certificate_out(certificate: CourseCertificate, course: Course) -> dict:
    return {
        "id": certificate.id,
        "code": f"ISSDC-LMS-{certificate.id.removeprefix('cert_')[:10].upper()}",
        "courseSlug": course.slug,
        "courseTitle": course.title,
        "issuedAt": certificate.issued_at.isoformat(),
    }


def _issue_certificate(
    db: Session, user_id: str, course: Course, enrollment: CourseEnrollment
) -> Optional[CourseCertificate]:
    """Issue a certificate when the curriculum and assessment are complete."""
    certificate = _certificate(db, user_id, course.id)
    if certificate:
        return certificate
    lessons = _all_lessons(course)
    completed = _completed_ids(db, user_id, [lesson.id for lesson in lessons])
    if len(completed) < len(lessons):
        return None
    best = _best_attempt(db, user_id, course.id)
    if not best or not best.passed:
        return None
    certificate = CourseCertificate(user_id=user_id, course_id=course.id)
    db.add(certificate)
    enrollment.status = "Completed"
    enrollment.completed_at = utcnow()
    db.flush()
    return certificate


def _course_state(db: Session, user_id: str, course: Course) -> dict:
    enrollment = _enrollment(db, user_id, course.id)
    lessons, completed, progress, best, certificate = _course_progress(
        db, user_id, course
    )
    lesson_by_id = {lesson.id: lesson for lesson in lessons}
    notes = db.execute(
        select(LessonNote, CourseLesson)
        .join(CourseLesson, LessonNote.lesson_id == CourseLesson.id)
        .join(CourseModule, CourseLesson.module_id == CourseModule.id)
        .where(LessonNote.user_id == user_id, CourseModule.course_id == course.id)
    ).all()
    return {
        "enrolled": enrollment is not None,
        "enrollment": (
            _enrollment_out(db, enrollment, course) if enrollment is not None else None
        ),
        "progress": progress,
        "completedLessonIds": sorted(
            lesson_by_id[lesson_id].slug
            for lesson_id in completed
            if lesson_id in lesson_by_id
        ),
        "bookmarks": [
            row.slug
            for note, row in notes
            if note.bookmarked
        ],
        "notes": {
            row.slug: note.body
            for note, row in notes
            if note.body
        },
        "certificate": _certificate_out(certificate, course) if certificate else None,
        "bestScore": best.score if best else None,
        "passedAssessment": bool(best and best.passed),
        "passScore": course.pass_score,
        "allLessonsComplete": len(completed) == len(lessons) and bool(lessons),
    }


def _streak(dates: list) -> int:
    days = {value.date() for value in dates if value}
    if not days:
        return 0
    today = utcnow().date()
    cursor = today if today in days else today - timedelta(days=1)
    if cursor not in days:
        return 0
    streak = 0
    while cursor in days:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


# ------------------------------------------------------------------ endpoints


class CompletionUpdate(BaseModel):
    completed: bool


class BookmarkUpdate(BaseModel):
    bookmarked: bool


class NoteUpdate(BaseModel):
    body: str = Field(default="", max_length=4000)


class AssessmentSubmission(BaseModel):
    answers: list[int] = Field(default_factory=list, max_length=50)


@router.get("/dashboard")
def dashboard(request: Request, db: Session = Depends(get_db)) -> dict:
    user = require_roles(request, "student")
    courses = db.scalars(_course_query().order_by(Course.sort_order, Course.title)).all()
    course_by_id = {course.id: course for course in courses}
    enrollments = db.scalars(
        select(CourseEnrollment)
        .where(CourseEnrollment.user_id == user["id"])
        .order_by(CourseEnrollment.last_accessed_at.desc())
    ).all()
    enrollment_out = [
        _enrollment_out(db, row, course_by_id[row.course_id])
        for row in enrollments
        if row.course_id in course_by_id
    ]

    completed_rows = db.execute(
        select(LessonCompletion.completed_at, CourseLesson.duration_minutes)
        .join(CourseLesson, LessonCompletion.lesson_id == CourseLesson.id)
        .where(LessonCompletion.user_id == user["id"])
    ).all()
    minutes_learned = sum(row.duration_minutes for row in completed_rows)
    certificates = db.scalars(
        select(CourseCertificate)
        .where(CourseCertificate.user_id == user["id"])
        .order_by(CourseCertificate.issued_at.desc())
    ).all()
    enrolled_ids = {row.course_id for row in enrollments}

    continue_learning = [
        item
        for item in enrollment_out
        if item["status"] != "Completed"
    ][:3]
    recommended = [
        {
            "slug": course.slug,
            "title": course.title,
            "subtitle": course.subtitle,
            "level": course.level,
            "duration": course.duration,
            "category": course.category,
            "accent": course.accent,
            "image": course.image,
            "lessonCount": len(_all_lessons(course)),
        }
        for course in courses
        if course.id not in enrolled_ids
    ][:3]

    recent_rows = db.execute(
        select(LessonCompletion, CourseLesson, Course, CourseModule)
        .join(CourseLesson, LessonCompletion.lesson_id == CourseLesson.id)
        .join(CourseModule, CourseLesson.module_id == CourseModule.id)
        .join(Course, CourseModule.course_id == Course.id)
        .where(LessonCompletion.user_id == user["id"])
        .order_by(LessonCompletion.completed_at.desc())
        .limit(5)
    ).all()
    recent_activity = [
        {
            "lessonSlug": lesson.slug,
            "lessonTitle": lesson.title,
            "courseSlug": course.slug,
            "courseTitle": course.title,
            "completedAt": completion.completed_at.isoformat(),
        }
        for completion, lesson, course, _module in recent_rows
    ]

    bookmark_rows = db.execute(
        select(LessonNote, CourseLesson, Course, CourseModule)
        .join(CourseLesson, LessonNote.lesson_id == CourseLesson.id)
        .join(CourseModule, CourseLesson.module_id == CourseModule.id)
        .join(Course, CourseModule.course_id == Course.id)
        .where(LessonNote.user_id == user["id"], LessonNote.bookmarked.is_(True))
        .order_by(LessonNote.updated_at.desc())
        .limit(6)
    ).all()
    bookmarks = [
        {
            "lessonSlug": lesson.slug,
            "lessonTitle": lesson.title,
            "courseSlug": course.slug,
            "courseTitle": course.title,
            "note": note.body,
        }
        for note, lesson, course, _module in bookmark_rows
    ]

    today = utcnow().date()
    by_day = Counter(
        row.completed_at.date() for row in completed_rows if row.completed_at
    )
    weekly = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        weekly.append(
            {
                "date": day.isoformat(),
                "label": day.strftime("%a"),
                "count": by_day.get(day, 0),
            }
        )

    certificate_rows = []
    for certificate in certificates:
        course = course_by_id.get(certificate.course_id)
        if course:
            certificate_rows.append(_certificate_out(certificate, course))

    return {
        "stats": {
            "enrolled": len(enrollments),
            "inProgress": sum(1 for item in enrollment_out if item["status"] != "Completed"),
            "completed": len(certificates),
            "lessonsCompleted": len(completed_rows),
            "minutesLearned": minutes_learned,
            "certificates": len(certificates),
            "streak": _streak([row.completed_at for row in completed_rows]),
        },
        "enrollments": enrollment_out,
        "continueLearning": continue_learning,
        "recommended": recommended,
        "recentActivity": recent_activity,
        "bookmarks": bookmarks,
        "weekly": weekly,
        "certificates": certificate_rows,
    }


@router.get("/courses/{slug}/state")
def course_state(
    slug: str,
    request: Request,
    lesson: Optional[str] = Query(default=None, max_length=160),
    db: Session = Depends(get_db),
) -> dict:
    user = require_roles(request, "student")
    course = _course_or_404(db, slug)
    enrollment = _enrollment(db, user["id"], course.id)
    if enrollment is not None and lesson:
        selected = next((item for item in _all_lessons(course) if item.slug == lesson), None)
        if selected is not None:
            enrollment.last_lesson_id = selected.id
            enrollment.last_accessed_at = utcnow()
            db.commit()
    data = _course_state(db, user["id"], course)
    if enrollment is not None:
        # Keep the response fresh after recording lesson access.
        data["enrollment"] = _enrollment_out(db, enrollment, course)
    return data


@router.post("/courses/{slug}/enroll")
def enroll(
    slug: str,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> dict:
    user = require_roles(request, "student")
    require_csrf(request)
    course = _course_or_404(db, slug)
    existing = _enrollment(db, user["id"], course.id)
    enrollment = existing or _ensure_enrollment(db, user["id"], course)
    enrollment.last_accessed_at = utcnow()
    db.commit()
    response.status_code = 200 if existing else 201
    return _enrollment_out(db, enrollment, course)


@router.put("/courses/{slug}/lessons/{lesson_slug}/complete")
def set_completion(
    slug: str,
    lesson_slug: str,
    payload: CompletionUpdate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    user = require_roles(request, "student")
    require_csrf(request)
    course = _course_or_404(db, slug)
    lesson = _lesson_or_404(course, lesson_slug)
    enrollment = _ensure_enrollment(db, user["id"], course)
    existing = db.scalar(
        select(LessonCompletion).where(
            LessonCompletion.user_id == user["id"],
            LessonCompletion.lesson_id == lesson.id,
        )
    )
    if payload.completed and existing is None:
        db.add(LessonCompletion(user_id=user["id"], lesson_id=lesson.id))
    elif not payload.completed and existing is not None:
        db.delete(existing)
    enrollment.last_lesson_id = lesson.id
    enrollment.last_accessed_at = utcnow()
    db.flush()
    if payload.completed:
        _issue_certificate(db, user["id"], course, enrollment)
    db.commit()
    return {
        **_course_state(db, user["id"], course),
        "lessonSlug": lesson.slug,
        "completed": payload.completed,
    }


@router.put("/courses/{slug}/lessons/{lesson_slug}/bookmark")
def set_bookmark(
    slug: str,
    lesson_slug: str,
    payload: BookmarkUpdate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    user = require_roles(request, "student")
    require_csrf(request)
    course = _course_or_404(db, slug)
    lesson = _lesson_or_404(course, lesson_slug)
    _ensure_enrollment(db, user["id"], course)
    note = db.scalar(
        select(LessonNote).where(
            LessonNote.user_id == user["id"], LessonNote.lesson_id == lesson.id
        )
    )
    if note is None:
        note = LessonNote(user_id=user["id"], lesson_id=lesson.id)
        db.add(note)
    note.bookmarked = payload.bookmarked
    db.commit()
    return {"lessonSlug": lesson.slug, "bookmarked": payload.bookmarked}


@router.put("/courses/{slug}/lessons/{lesson_slug}/note")
def save_note(
    slug: str,
    lesson_slug: str,
    payload: NoteUpdate,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    user = require_roles(request, "student")
    require_csrf(request)
    course = _course_or_404(db, slug)
    lesson = _lesson_or_404(course, lesson_slug)
    _ensure_enrollment(db, user["id"], course)
    note = db.scalar(
        select(LessonNote).where(
            LessonNote.user_id == user["id"], LessonNote.lesson_id == lesson.id
        )
    )
    if note is None:
        note = LessonNote(user_id=user["id"], lesson_id=lesson.id)
        db.add(note)
    note.body = payload.body.strip()
    db.commit()
    return {"lessonSlug": lesson.slug, "body": note.body}


@router.post("/courses/{slug}/assessment")
def submit_assessment(
    slug: str,
    payload: AssessmentSubmission,
    request: Request,
    db: Session = Depends(get_db),
) -> dict:
    user = require_roles(request, "student")
    require_csrf(request)
    course = _course_or_404(db, slug)
    enrollment = _ensure_enrollment(db, user["id"], course)
    questions = course.assessment or []
    if not questions:
        raise HTTPException(status_code=400, detail="This course has no assessment yet.")
    answers = list(payload.answers)
    results = []
    correct_count = 0
    for index, item in enumerate(questions):
        selected = answers[index] if index < len(answers) else -1
        correct_index = int(item.get("answer", -1))
        is_correct = selected == correct_index
        if is_correct:
            correct_count += 1
        results.append(
            {
                "question": item.get("question", ""),
                "options": item.get("options", []),
                "selected": selected,
                "correctIndex": correct_index,
                "correct": is_correct,
                "explanation": item.get("explanation", ""),
            }
        )
    score = round((correct_count / len(questions)) * 100)
    passed = score >= course.pass_score
    attempt = AssessmentAttempt(
        user_id=user["id"],
        course_id=course.id,
        score=score,
        passed=passed,
        answers=answers,
    )
    db.add(attempt)
    enrollment.last_accessed_at = utcnow()
    db.flush()
    certificate = _issue_certificate(db, user["id"], course, enrollment) if passed else None
    db.commit()
    state = _course_state(db, user["id"], course)
    return {
        "score": score,
        "passed": passed,
        "passScore": course.pass_score,
        "correctCount": correct_count,
        "total": len(questions),
        "results": results,
        "certificate": _certificate_out(certificate, course) if certificate else state.get("certificate"),
        "allLessonsComplete": state["allLessonsComplete"],
        "progress": state["progress"],
        "completedLessonIds": state["completedLessonIds"],
        "enrollment": state["enrollment"],
    }


@router.get("/certificates")
def list_certificates(request: Request, db: Session = Depends(get_db)) -> list[dict]:
    user = require_roles(request, "student")
    rows = db.execute(
        select(CourseCertificate, Course)
        .join(Course, CourseCertificate.course_id == Course.id)
        .where(CourseCertificate.user_id == user["id"])
        .order_by(CourseCertificate.issued_at.desc())
    ).all()
    return [_certificate_out(certificate, course) for certificate, course in rows]


@router.get("/certificates/{certificate_id}")
def certificate_detail(
    certificate_id: str, request: Request, db: Session = Depends(get_db)
) -> dict:
    user = require_roles(request, "student")
    row = db.execute(
        select(CourseCertificate, Course, User)
        .join(Course, CourseCertificate.course_id == Course.id)
        .join(User, CourseCertificate.user_id == User.id)
        .where(
            CourseCertificate.id == certificate_id,
            CourseCertificate.user_id == user["id"],
        )
    ).first()
    if not row:
        raise HTTPException(status_code=404, detail="Certificate not found.")
    certificate, course, learner = row
    data = _certificate_out(certificate, course)
    data.update(
        {
            "learnerName": learner.name,
            "learnerEmail": learner.email,
            "courseLevel": course.level,
            "courseDuration": course.duration,
            "instructor": course.instructor,
            "certificateId": certificate.id,
            "courseDescription": course.description,
        }
    )
    return data
