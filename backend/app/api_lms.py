"""Public GYAAN course catalogue and lesson-reading API.

Course content is public so learners can preview lessons before creating an
account.  Enrollment, progress, notes, assessment attempts and certificates
are handled by the authenticated portal API.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from .db import (
    Course,
    CourseEnrollment,
    CourseLesson,
    CourseModule,
    Mission,
    get_db,
)

router = APIRouter(prefix="/api/lms", tags=["learning"])


def _course_query():
    return select(Course).options(
        selectinload(Course.modules).selectinload(CourseModule.lessons)
    )


def _flatten_lessons(course: Course) -> list[CourseLesson]:
    return [lesson for module in course.modules for lesson in module.lessons]


def _lesson_meta(lesson: CourseLesson) -> dict:
    return {
        "slug": lesson.slug,
        "title": lesson.title,
        "summary": lesson.summary,
        "kind": lesson.kind,
        "durationMinutes": lesson.duration_minutes,
    }


def _enrollment_counts(db: Session) -> dict[str, int]:
    rows = db.execute(
        select(CourseEnrollment.course_id, func.count(CourseEnrollment.id)).group_by(
            CourseEnrollment.course_id
        )
    ).all()
    return {course_id: count for course_id, count in rows}


def _course_summary(course: Course, learners: int = 0) -> dict:
    lessons = _flatten_lessons(course)
    return {
        "slug": course.slug,
        "title": course.title,
        "subtitle": course.subtitle,
        "description": course.description,
        "level": course.level,
        "duration": course.duration,
        "category": course.category,
        "accent": course.accent,
        "image": course.image,
        "instructor": course.instructor,
        "featured": course.featured,
        "moduleCount": len(course.modules),
        "lessonCount": len(lessons),
        "minutes": sum(lesson.duration_minutes for lesson in lessons),
        "missionSlugs": course.mission_slugs or [],
        "learners": learners,
        "assessmentCount": len(course.assessment or []),
        "passScore": course.pass_score,
    }


def _course_detail(course: Course, learners: int, missions: list[Mission]) -> dict:
    data = _course_summary(course, learners)
    data.update(
        {
            "outcomes": course.outcomes or [],
            "prerequisites": course.prerequisites or [],
            "modules": [
                {
                    "slug": module.slug,
                    "title": module.title,
                    "summary": module.summary,
                    "lessonCount": len(module.lessons),
                    "lessons": [_lesson_meta(lesson) for lesson in module.lessons],
                }
                for module in course.modules
            ],
            # Correct answers and explanations stay on the server.
            "assessment": [
                {
                    "question": item.get("question", ""),
                    "options": item.get("options", []),
                }
                for item in (course.assessment or [])
            ],
            "missions": [
                {
                    "slug": mission.slug,
                    "name": mission.name,
                    "shortName": mission.short_name,
                }
                for mission in missions
            ],
        }
    )
    return data


def _missions_for(db: Session, course: Course) -> list[Mission]:
    slugs = [slug for slug in (course.mission_slugs or []) if slug]
    if not slugs:
        return []
    rows = db.scalars(select(Mission).where(Mission.slug.in_(slugs))).all()
    order = {slug: index for index, slug in enumerate(slugs)}
    return sorted(rows, key=lambda row: order.get(row.slug, 999))


@router.get("/courses")
def list_courses(
    q: str = Query(default="", max_length=120),
    category: str = Query(default="", max_length=80),
    level: str = Query(default="", max_length=40),
    db: Session = Depends(get_db),
) -> list[dict]:
    courses = db.scalars(
        _course_query().order_by(Course.sort_order, Course.title)
    ).all()
    term = q.strip().lower()
    rows = []
    learners = _enrollment_counts(db)
    for course in courses:
        if category and course.category != category:
            continue
        if level and course.level != level:
            continue
        if term:
            haystack = " ".join(
                [
                    course.title,
                    course.subtitle,
                    course.description,
                    course.category,
                    course.instructor,
                ]
            ).lower()
            if term not in haystack:
                continue
        rows.append(_course_summary(course, learners.get(course.id, 0)))
    return rows


@router.get("/courses/{slug}")
def course_detail(slug: str, db: Session = Depends(get_db)) -> dict:
    course = db.scalar(_course_query().where(Course.slug == slug))
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")
    learners = db.scalar(
        select(func.count(CourseEnrollment.id)).where(CourseEnrollment.course_id == course.id)
    ) or 0
    return _course_detail(course, learners, _missions_for(db, course))


@router.get("/courses/{slug}/lessons/{lesson_slug}")
def lesson_detail(slug: str, lesson_slug: str, db: Session = Depends(get_db)) -> dict:
    course = db.scalar(_course_query().where(Course.slug == slug))
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")
    lessons = _flatten_lessons(course)
    index = next((i for i, lesson in enumerate(lessons) if lesson.slug == lesson_slug), -1)
    if index < 0:
        raise HTTPException(status_code=404, detail="Lesson not found.")
    lesson = lessons[index]
    module = next(module for module in course.modules if module.id == lesson.module_id)
    return {
        "course": {
            "slug": course.slug,
            "title": course.title,
            "level": course.level,
            "duration": course.duration,
            "category": course.category,
            "accent": course.accent,
        },
        "module": {"slug": module.slug, "title": module.title},
        "lesson": {
            "slug": lesson.slug,
            "title": lesson.title,
            "summary": lesson.summary,
            "kind": lesson.kind,
            "durationMinutes": lesson.duration_minutes,
            "sections": lesson.sections or [],
            "keyPoints": lesson.key_points or [],
            "resources": lesson.resources or [],
        },
        "position": index + 1,
        "totalLessons": len(lessons),
        "prev": _lesson_meta(lessons[index - 1]) if index > 0 else None,
        "next": _lesson_meta(lessons[index + 1]) if index + 1 < len(lessons) else None,
    }
