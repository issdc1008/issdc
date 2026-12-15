"""Seed the production content tables from verified official records.

The source file ``data/official_content.json`` is generated from the curated
official ISSDC/ISRO records used by the public portal.  Every record keeps the
official URL it came from, so it can be re-verified.

Usage
-----
    python -m app.seed_content
    python -m app.seed_content --verify-urls
"""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import httpx
from sqlalchemy import select

from . import config
from .db import (
    Announcement,
    Document,
    Event,
    LearningPath,
    Mission,
    NewsItem,
    Publication,
    SessionLocal,
    init_db,
    utcnow,
)

SOURCE_FILE = config.DATA_DIR / "official_content.json"


def _parse_date(value: str) -> Optional[datetime]:
    if not value:
        return None
    for fmt in ("%Y-%m-%d", "%d %B %Y", "%d %b %Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(value.strip(), fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    return None


def _upsert(db, model, record_id: str, values: dict):
    row = db.get(model, record_id)
    if row is None:
        row = model(id=record_id, **values)
        db.add(row)
    else:
        for key, value in values.items():
            setattr(row, key, value)
    return row


def seed(verify_urls: bool = False) -> dict:
    if not SOURCE_FILE.exists():
        raise SystemExit(f"Missing content file: {SOURCE_FILE}")
    payload = json.loads(SOURCE_FILE.read_text(encoding="utf-8"))
    verified_at = utcnow()
    counts = {
        "missions": 0,
        "news": 0,
        "events": 0,
        "documents": 0,
        "publications": 0,
        "announcements": 0,
        "learning_paths": 0,
    }

    with SessionLocal() as db:
        for index, item in enumerate(payload.get("missions", [])):
            _upsert(
                db,
                Mission,
                item["slug"],
                {
                    "slug": item["slug"],
                    "name": item.get("name", item["slug"]),
                    "short_name": item.get("shortName", ""),
                    "category": item.get("category", ""),
                    "status": item.get("status", ""),
                    "launch_date": item.get("launch", ""),
                    "launch_vehicle": item.get("launchVehicle", ""),
                    "summary": item.get("summary", ""),
                    "overview": item.get("overview", ""),
                    "objectives": item.get("objectives", []),
                    "payloads": item.get("payloads", []),
                    "facts": item.get("facts", []),
                    "image": item.get("image", ""),
                    "image_alt": item.get("imageAlt", ""),
                    "data_url": item.get("dataUrl", ""),
                    "data_label": item.get("dataLabel", ""),
                    "official_url": item.get("officialUrl", ""),
                    "featured": bool(item.get("featured")),
                    "sort_order": index,
                    "source_verified_at": verified_at,
                },
            )
            counts["missions"] += 1

        for item in payload.get("events", []):
            _upsert(
                db,
                Event,
                item["id"][:32],
                {
                    "title": item.get("title", ""),
                    "summary": item.get("summary", ""),
                    "body": item.get("source", ""),
                    "category": item.get("category", "Event"),
                    "starts_at": _parse_date(item.get("date", "")) or utcnow(),
                    "location": "",
                    "mode": "Online",
                    "registration_url": item.get("url", ""),
                    "is_official": True,
                },
            )
            counts["events"] += 1

        for item in payload.get("documents", []):
            _upsert(
                db,
                Document,
                item["id"][:32],
                {
                    "title": item.get("title", ""),
                    "description": item.get("description", ""),
                    "doc_type": item.get("type", "Document"),
                    "mission": item.get("mission", ""),
                    "category": item.get("category", ""),
                    "url": item.get("url", ""),
                    "is_official": True,
                },
            )
            counts["documents"] += 1

        for item in payload.get("publications", []):
            try:
                year = int(str(item.get("year", "0"))[:4])
            except ValueError:
                year = 0
            _upsert(
                db,
                Publication,
                item["id"][:32],
                {
                    "title": item.get("title", ""),
                    "authors": item.get("authors", "ISSDC document archive"),
                    "venue": item.get("venue", ""),
                    "year": year,
                    "mission": item.get("mission", ""),
                    "summary": item.get("summary", ""),
                    "url": item.get("url", ""),
                    "pub_type": item.get("type", "Research paper"),
                    "is_official": True,
                },
            )
            counts["publications"] += 1

        for item in payload.get("announcements", []):
            published_at = _parse_date(item.get("date", "")) or utcnow()
            _upsert(
                db,
                Announcement,
                item["id"][:32],
                {
                    "title": item.get("title", ""),
                    "body": item.get("summary", ""),
                    "category": item.get("category", "Announcement"),
                    "published_at": published_at,
                    "url": item.get("href", ""),
                    "priority": "normal",
                    "is_official": True,
                },
            )
            news_id = f"news_{item['id']}"[:32]
            _upsert(
                db,
                NewsItem,
                news_id,
                {
                    "slug": item["id"][:160],
                    "title": item.get("title", ""),
                    "summary": item.get("summary", ""),
                    "body": item.get("summary", ""),
                    "category": item.get("category", "Update"),
                    "published_at": published_at,
                    "source_url": item.get("href", ""),
                    "is_official": True,
                },
            )
            counts["news"] += 1
            counts["announcements"] += 1

        for index, item in enumerate(payload.get("learning_paths", [])):
            _upsert(
                db,
                LearningPath,
                item["id"][:120],
                {
                    "title": item.get("title", ""),
                    "level": item.get("level", "Foundation"),
                    "duration": item.get("duration", ""),
                    "description": item.get("description", ""),
                    "modules": item.get("modules", []),
                    "mission_slugs": item.get("missionSlugs", []),
                    "accent": item.get("accent", "teal"),
                    "sort_order": index,
                },
            )
            counts["learning_paths"] += 1

        db.commit()

    if verify_urls:
        _verify(payload)

    return counts


def seed_if_empty() -> dict:
    """Populate the content tables on first boot without overwriting edits."""
    init_db()
    with SessionLocal() as db:
        has_content = db.scalar(select(Mission.id).limit(1)) is not None
    if has_content:
        return {"status": "present"}
    counts = seed()
    print("[seed] " + ", ".join(f"{key}={value}" for key, value in counts.items()))
    return counts


def _verify(payload: dict) -> None:
    urls: list[str] = []
    for key, field in (
        ("missions", "officialUrl"),
        ("events", "url"),
        ("documents", "url"),
        ("publications", "url"),
        ("announcements", "href"),
    ):
        for item in payload.get(key, []):
            url = item.get(field)
            if url and url.startswith("http"):
                urls.append(url)
    ok = failed = 0
    with httpx.Client(
        timeout=15,
        follow_redirects=True,
        headers={"User-Agent": config.USER_AGENT},
    ) as client:
        for url in sorted(set(urls)):
            try:
                response = client.head(url)
                if response.status_code >= 400:
                    response = client.get(url)
                if response.status_code < 400:
                    ok += 1
                else:
                    failed += 1
                    print(f"[verify] {response.status_code} {url}")
            except Exception as exc:  # noqa: BLE001
                failed += 1
                print(f"[verify] {exc.__class__.__name__}: {url}")
    print(f"[verify] {ok} URLs reachable, {failed} failed")


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed official ISSDC content")
    parser.add_argument("--verify-urls", action="store_true", help="check every official URL")
    args = parser.parse_args()
    init_db()
    counts = seed(verify_urls=args.verify_urls)
    print("[seed] " + ", ".join(f"{key}={value}" for key, value in counts.items()))


if __name__ == "__main__":
    main()
