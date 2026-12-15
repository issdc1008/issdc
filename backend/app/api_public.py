"""Public content, search, contact and newsletter endpoints."""

from __future__ import annotations

import re
import time
from collections import defaultdict, deque
from typing import Deque, Dict, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from .db import (
    Announcement,
    ContactMessage,
    Course,
    Document,
    Event,
    LearningPath,
    Mission,
    NewsItem,
    NewsletterSubscriber,
    Publication,
    get_db,
    utcnow,
)

router = APIRouter(prefix="/api", tags=["public"])

_contact_log: Dict[str, Deque[float]] = defaultdict(deque)
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")


def _rate_limit(
    request: Request,
    bucket: Dict[str, Deque[float]],
    limit: int = 5,
    window: float = 60.0,
) -> bool:
    key = (
        request.headers.get("x-forwarded-for", "").split(",")[0].strip()
        or (request.client.host if request.client else "unknown")
    )
    now = time.monotonic()
    entries = bucket.setdefault(key, deque())
    while entries and now - entries[0] > window:
        entries.popleft()
    if len(entries) >= limit:
        return True
    entries.append(now)
    return False


def _date(value) -> str:
    return value.date().isoformat() if value else ""


def _iso(value) -> str:
    return value.isoformat() if value else ""


def _mission_out(row: Mission) -> dict:
    return {
        "slug": row.slug,
        "name": row.name,
        "shortName": row.short_name,
        "category": row.category,
        "status": row.status,
        "launch": row.launch_date,
        "launchVehicle": row.launch_vehicle,
        "summary": row.summary,
        "overview": row.overview,
        "objectives": row.objectives or [],
        "payloads": row.payloads or [],
        "facts": row.facts or [],
        "image": row.image,
        "imageAlt": row.image_alt,
        "dataUrl": row.data_url,
        "dataLabel": row.data_label,
        "officialUrl": row.official_url,
        "featured": row.featured,
    }


def _news_out(row: NewsItem) -> dict:
    return {
        "id": row.id,
        "slug": row.slug,
        "title": row.title,
        "summary": row.summary,
        "body": row.body,
        "category": row.category,
        "date": _date(row.published_at),
        "publishedAt": _iso(row.published_at),
        "url": row.source_url,
        "isOfficial": row.is_official,
        "image": row.image,
    }


def _event_out(row: Event) -> dict:
    return {
        "id": row.id,
        "title": row.title,
        "summary": row.summary,
        "body": row.body,
        "category": row.category,
        "date": _date(row.starts_at),
        "startsAt": _iso(row.starts_at),
        "endsAt": _iso(row.ends_at),
        "location": row.location,
        "mode": row.mode,
        "url": row.registration_url,
        "isOfficial": row.is_official,
    }


def _document_out(row: Document) -> dict:
    return {
        "id": row.id,
        "title": row.title,
        "description": row.description,
        "type": row.doc_type,
        "mission": row.mission,
        "category": row.category,
        "url": row.url,
        "date": _date(row.published_at),
        "fileSize": row.file_size,
        "isOfficial": row.is_official,
    }


def _publication_out(row: Publication) -> dict:
    return {
        "id": row.id,
        "title": row.title,
        "authors": row.authors,
        "venue": row.venue,
        "year": row.year,
        "mission": row.mission,
        "summary": row.summary,
        "doi": row.doi,
        "url": row.url,
        "type": row.pub_type,
        "isOfficial": row.is_official,
    }


def _announcement_out(row: Announcement) -> dict:
    return {
        "id": row.id,
        "title": row.title,
        "summary": row.body,
        "body": row.body,
        "category": row.category,
        "date": _date(row.published_at),
        "url": row.url,
        "href": row.url,
        "priority": row.priority,
        "isOfficial": row.is_official,
    }


def _learning_path_out(row: LearningPath) -> dict:
    return {
        "id": row.id,
        "title": row.title,
        "level": row.level,
        "duration": row.duration,
        "description": row.description,
        "modules": row.modules or [],
        "missionSlugs": row.mission_slugs or [],
        "accent": row.accent,
    }


@router.get("/content/missions")
def missions(db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(Mission).order_by(Mission.sort_order, Mission.name)).all()
    return [_mission_out(row) for row in rows]


@router.get("/content/missions/{slug}")
def mission(slug: str, db: Session = Depends(get_db)) -> dict:
    row = db.scalar(select(Mission).where(Mission.slug == slug))
    if not row:
        raise HTTPException(status_code=404, detail="Mission not found.")
    return _mission_out(row)


@router.get("/content/news")
def news(limit: int = Query(default=50, ge=1, le=200), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(NewsItem).order_by(NewsItem.published_at.desc()).limit(limit)).all()
    return [_news_out(row) for row in rows]


@router.get("/content/events")
def events(limit: int = Query(default=50, ge=1, le=200), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(Event).order_by(Event.starts_at.desc()).limit(limit)).all()
    return [_event_out(row) for row in rows]


@router.get("/content/documents")
def documents(limit: int = Query(default=100, ge=1, le=500), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(Document).order_by(Document.published_at.desc()).limit(limit)).all()
    return [_document_out(row) for row in rows]


@router.get("/content/publications")
def publications(limit: int = Query(default=100, ge=1, le=500), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(Publication).order_by(Publication.year.desc()).limit(limit)).all()
    return [_publication_out(row) for row in rows]


@router.get("/content/announcements")
def announcements(limit: int = Query(default=50, ge=1, le=200), db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(
        select(Announcement).order_by(Announcement.published_at.desc()).limit(limit)
    ).all()
    return [_announcement_out(row) for row in rows]


@router.get("/content/learning-paths")
def learning_paths(db: Session = Depends(get_db)) -> list[dict]:
    rows = db.scalars(select(LearningPath).order_by(LearningPath.sort_order, LearningPath.title)).all()
    return [_learning_path_out(row) for row in rows]


@router.get("/search")
def search(
    q: str = Query(default="", max_length=200),
    db: Session = Depends(get_db),
) -> dict:
    term = q.strip()
    if len(term) < 2:
        return {"query": term, "total": 0, "groups": {}}
    like = f"%{term}%"
    results: dict[str, list[dict]] = {}

    mission_rows = db.scalars(
        select(Mission).where(
            or_(Mission.name.ilike(like), Mission.summary.ilike(like), Mission.overview.ilike(like))
        ).limit(20)
    ).all()
    if mission_rows:
        results["Missions"] = [
            {"title": row.name, "description": row.summary, "href": f"/missions/{row.slug}"}
            for row in mission_rows
        ]

    news_rows = db.scalars(
        select(NewsItem).where(
            or_(NewsItem.title.ilike(like), NewsItem.summary.ilike(like))
        ).limit(20)
    ).all()
    if news_rows:
        results["News"] = [
            {"title": row.title, "description": row.summary, "href": "/news"} for row in news_rows
        ]

    event_rows = db.scalars(
        select(Event).where(or_(Event.title.ilike(like), Event.summary.ilike(like))).limit(20)
    ).all()
    if event_rows:
        results["Events"] = [
            {"title": row.title, "description": row.summary, "href": "/events"} for row in event_rows
        ]

    document_rows = db.scalars(
        select(Document).where(
            or_(Document.title.ilike(like), Document.description.ilike(like))
        ).limit(20)
    ).all()
    if document_rows:
        results["Documents"] = [
            {"title": row.title, "description": row.description, "href": row.url, "external": True}
            for row in document_rows
        ]

    publication_rows = db.scalars(
        select(Publication).where(
            or_(Publication.title.ilike(like), Publication.authors.ilike(like))
        ).limit(20)
    ).all()
    if publication_rows:
        results["Publications"] = [
            {"title": row.title, "description": row.venue, "href": row.url or "/research", "external": bool(row.url)}
            for row in publication_rows
        ]

    course_rows = db.scalars(
        select(Course).where(
            or_(
                Course.title.ilike(like),
                Course.subtitle.ilike(like),
                Course.description.ilike(like),
                Course.category.ilike(like),
            )
        ).limit(20)
    ).all()
    if course_rows:
        results["Learning"] = [
            {
                "title": row.title,
                "description": row.subtitle or row.description,
                "href": f"/gyaan/{row.slug}",
                "meta": row.level,
            }
            for row in course_rows
        ]

    total = sum(len(items) for items in results.values())
    return {"query": term, "total": total, "groups": results}


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., max_length=255)
    subject: str = Field(default="", max_length=200)
    message: str = Field(..., min_length=10, max_length=5000)


@router.post("/contact", status_code=201)
def contact(payload: ContactRequest, request: Request, db: Session = Depends(get_db)) -> dict:
    if _rate_limit(request, _contact_log, limit=5):
        raise HTTPException(status_code=429, detail="Too many messages. Please try again later.")
    if not EMAIL_RE.match(payload.email.strip()):
        raise HTTPException(status_code=400, detail="Enter a valid email address.")
    row = ContactMessage(
        name=payload.name.strip(),
        email=payload.email.strip().lower(),
        subject=payload.subject.strip(),
        message=payload.message.strip(),
    )
    db.add(row)
    db.commit()
    return {"status": "received", "id": row.id}


class NewsletterRequest(BaseModel):
    email: str = Field(..., max_length=255)


@router.post("/newsletter", status_code=201)
def newsletter(payload: NewsletterRequest, request: Request, db: Session = Depends(get_db)) -> dict:
    if _rate_limit(request, _contact_log, limit=10):
        raise HTTPException(status_code=429, detail="Too many requests. Please try again later.")
    email = payload.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Enter a valid email address.")
    existing = db.scalar(select(NewsletterSubscriber).where(NewsletterSubscriber.email == email))
    if existing:
        existing.is_active = True
        db.commit()
        return {"status": "subscribed"}
    db.add(NewsletterSubscriber(email=email))
    db.commit()
    return {"status": "subscribed"}
