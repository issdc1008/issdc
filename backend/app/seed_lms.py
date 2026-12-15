"""Seed the GYAAN learning-management tables from curated course content.

The source file ``data/lms_content.json`` contains the complete course
curriculum, including lesson reading material, key points, official resource
links and a short end-of-course assessment.  Course records keep the mission
slugs they reference so learners can move from a lesson to the archive.

Usage
-----
    python -m app.seed_lms
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from sqlalchemy import select

from . import config
from .db import (
    Course,
    CourseModule,
    CourseLesson,
    SessionLocal,
    init_db,
)

SOURCE_FILE = config.DATA_DIR / "lms_content.json"


def _duration_label(minutes: int) -> str:
    hours, remainder = divmod(max(0, minutes), 60)
    if hours and remainder:
        return f"{hours}h {remainder:02d}m"
    if hours:
        return f"{hours}h"
    return f"{remainder}m"


def _course_minutes(payload: dict) -> int:
    return sum(
        int(lesson.get("durationMinutes", 0))
        for module in payload.get("modules", [])
        for lesson in module.get("lessons", [])
    )


def seed_lms() -> dict:
    """Create or update every course in the curated LMS source file."""
    if not SOURCE_FILE.exists():
        raise SystemExit(f"Missing LMS content file: {SOURCE_FILE}")
    payload = json.loads(SOURCE_FILE.read_text(encoding="utf-8"))
    courses = payload.get("courses", [])
    counts = {"courses": 0, "modules": 0, "lessons": 0}

    with SessionLocal() as db:
        for course_index, item in enumerate(courses):
            slug = str(item.get("slug", "")).strip()
            if not slug:
                continue
            minutes = _course_minutes(item)
            course = db.get(Course, slug)
            if course is None:
                course = Course(id=slug, slug=slug)
                db.add(course)
            course.title = item.get("title", slug)
            course.subtitle = item.get("subtitle", "")
            course.description = item.get("description", "")
            course.level = item.get("level", "Foundation")
            course.duration = _duration_label(minutes)
            course.category = item.get("category", "")
            course.accent = item.get("accent", "teal")
            course.image = item.get("image", "")
            course.instructor = item.get("instructor", "ISSDC Learning Team")
            course.outcomes = item.get("outcomes", [])
            course.prerequisites = item.get("prerequisites", [])
            course.mission_slugs = item.get("missionSlugs", [])
            course.assessment = item.get("assessment", [])
            course.pass_score = int(item.get("passScore", 70))
            course.featured = bool(item.get("featured"))
            course.sort_order = course_index
            db.flush()

            existing_modules = {module.slug: module for module in course.modules}
            kept_modules: set[str] = set()
            for module_index, module_item in enumerate(item.get("modules", [])):
                module_slug = str(module_item.get("slug", "")).strip()
                if not module_slug:
                    continue
                kept_modules.add(module_slug)
                module = existing_modules.get(module_slug)
                if module is None:
                    module = CourseModule(
                        id=f"{slug}:{module_slug}"[:200],
                        course_id=course.id,
                        slug=module_slug,
                        title=module_item.get("title", module_slug),
                    )
                    db.add(module)
                module.title = module_item.get("title", module_slug)
                module.summary = module_item.get("summary", "")
                module.position = module_index
                db.flush()

                existing_lessons = {lesson.slug: lesson for lesson in module.lessons}
                kept_lessons: set[str] = set()
                for lesson_index, lesson_item in enumerate(module_item.get("lessons", [])):
                    lesson_slug = str(lesson_item.get("slug", "")).strip()
                    if not lesson_slug:
                        continue
                    kept_lessons.add(lesson_slug)
                    lesson = existing_lessons.get(lesson_slug)
                    if lesson is None:
                        lesson = CourseLesson(
                            id=f"{module.id}:{lesson_slug}"[:260],
                            module_id=module.id,
                            slug=lesson_slug,
                        )
                        db.add(lesson)
                    lesson.title = lesson_item.get("title", lesson_slug)
                    lesson.summary = lesson_item.get("summary", "")
                    lesson.kind = lesson_item.get("kind", "Reading")
                    lesson.duration_minutes = int(lesson_item.get("durationMinutes", 15))
                    lesson.sections = lesson_item.get("sections", [])
                    lesson.key_points = lesson_item.get("keyPoints", [])
                    lesson.resources = lesson_item.get("resources", [])
                    lesson.position = lesson_index
                    counts["lessons"] += 1

                for lesson_slug, lesson in existing_lessons.items():
                    if lesson_slug not in kept_lessons:
                        db.delete(lesson)
                counts["modules"] += 1

            for module_slug, module in existing_modules.items():
                if module_slug not in kept_modules:
                    db.delete(module)
            counts["courses"] += 1

        db.commit()

    return counts


def seed_lms_if_empty() -> dict:
    """Populate GYAAN on first boot without overwriting learner progress."""
    init_db()
    with SessionLocal() as db:
        has_courses = db.scalar(select(Course.id).limit(1)) is not None
    if has_courses:
        return {"status": "present"}
    if not SOURCE_FILE.exists():
        print(f"[seed-lms] skipped: {SOURCE_FILE.name} is missing")
        return {"status": "missing"}
    counts = seed_lms()
    print("[seed-lms] " + ", ".join(f"{key}={value}" for key, value in counts.items()))
    return counts


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed GYAAN courses and lessons")
    parser.add_argument(
        "--verify-resources",
        action="store_true",
        help="check that every lesson resource URL is present",
    )
    args = parser.parse_args()
    init_db()
    counts = seed_lms()
    print("[seed-lms] " + ", ".join(f"{key}={value}" for key, value in counts.items()))
    if args.verify_resources:
        payload = json.loads(Path(SOURCE_FILE).read_text(encoding="utf-8"))
        missing = 0
        total = 0
        for course in payload.get("courses", []):
            for module in course.get("modules", []):
                for lesson in module.get("lessons", []):
                    for resource in lesson.get("resources", []):
                        total += 1
                        if not str(resource.get("url", "")).startswith("https://"):
                            missing += 1
                            print(f"[verify] missing URL: {course['slug']}/{lesson['slug']} {resource}")
        print(f"[verify] {total - missing}/{total} lesson resources have official URLs")


if __name__ == "__main__":
    main()
