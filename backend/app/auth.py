"""Server-side accounts and sessions for the ISSDC portal.

Passwords are hashed with PBKDF2-HMAC-SHA256.  Sessions are opaque random
tokens stored as SHA-256 hashes in the database and sent to the browser as
HttpOnly cookies.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import os
import secrets
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from typing import Iterator, Optional

from sqlalchemy import select, update

from . import config
from .db import AuthSession, ExternalIdentity, SessionLocal, User, init_db as create_schema, utcnow

PBKDF2_ITERATIONS = 260_000
SESSION_TTL_SECONDS = 8 * 60 * 60
COOKIE_NAME = "issdc_session"
CSRF_COOKIE_NAME = "issdc_csrf"

VALID_ROLES = {"student", "author", "scientist", "admin"}
PUBLIC_ROLES = {"student", "author", "scientist"}


@contextmanager
def _session() -> Iterator:
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def init_db() -> None:
    create_schema()
    with _session() as db:
        db.execute(
            AuthSession.__table__.delete().where(AuthSession.expires_at <= utcnow())
        )
    _create_configured_admin()


def _create_configured_admin() -> None:
    """Create the first administrator from environment variables.

    There is deliberately no default administrator password.  Set
    ``ISSDC_ADMIN_EMAIL`` and ``ISSDC_ADMIN_PASSWORD`` once during deployment,
    then remove the password from the environment if you prefer.
    """
    email = os.getenv("ISSDC_ADMIN_EMAIL", "").strip().lower()
    password = os.getenv("ISSDC_ADMIN_PASSWORD", "")
    name = os.getenv("ISSDC_ADMIN_NAME", "Portal Administrator").strip()
    if not email or len(password) < 12:
        return
    with _session() as db:
        existing = db.scalar(select(User).where(User.email == email))
        if existing:
            return
        db.add(
            User(
                id=secrets.token_hex(12),
                email=email,
                password_hash=hash_password(password),
                name=name or "Portal Administrator",
                role="admin",
                affiliation=os.getenv("ISSDC_ORGANISATION", "").strip() or None,
            )
        )
        print(f"[auth] created administrator account for {email}")


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITERATIONS)
    return "pbkdf2_sha256${}${}${}".format(
        PBKDF2_ITERATIONS,
        base64.b64encode(salt).decode("ascii"),
        base64.b64encode(derived).decode("ascii"),
    )


def verify_password(password: str, stored: str) -> bool:
    try:
        algorithm, iterations, salt_b64, hash_b64 = stored.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        derived = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            base64.b64decode(salt_b64),
            int(iterations),
        )
        return hmac.compare_digest(derived, base64.b64decode(hash_b64))
    except (ValueError, TypeError):
        return False


def public_user(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "affiliation": user.affiliation,
    }


def authenticate(email: str, password: str) -> Optional[dict]:
    with _session() as db:
        user = db.scalar(select(User).where(User.email == email.strip().lower()))
        if not user or not user.is_active or not verify_password(password, user.password_hash):
            return None
        return public_user(user)


def create_user(
    email: str,
    password: str,
    name: str,
    role: str,
    affiliation: Optional[str] = None,
) -> Optional[dict]:
    if role not in PUBLIC_ROLES or len(password) < 8:
        return None
    email = email.strip().lower()
    name = name.strip()
    if not email or not name:
        return None
    with _session() as db:
        if db.scalar(select(User).where(User.email == email)):
            return None
        user = User(
            id=secrets.token_hex(12),
            email=email,
            password_hash=hash_password(password),
            name=name,
            role=role,
            affiliation=(affiliation or "").strip() or None,
        )
        db.add(user)
        db.flush()
        return public_user(user)



AUTHENTIK_ROLE_GROUPS = {
    "issdc-student": "student",
    "issdc-author": "author",
    "issdc-scientist": "scientist",
    "issdc-admin": "admin",
}


def authenticate_authentik_user(
    subject: str,
    email: str,
    name: str,
    groups: list[str],
    email_verified: bool,
) -> Optional[dict]:
    """Find or create an ISSDC account linked to a verified Authentik identity."""

    subject = (subject or "").strip()
    email = (email or "").strip().lower()
    name = (name or "").strip()
    groups = groups if isinstance(groups, list) else []

    if not subject or not email or not name or email_verified is not True:
        return None

    if len(subject) > 255 or len(email) > 255 or len(name) > 120:
        return None

    matched_roles = {
        AUTHENTIK_ROLE_GROUPS[group]
        for group in groups
        if isinstance(group, str) and group in AUTHENTIK_ROLE_GROUPS
    }

    # Reject missing or conflicting ISSDC role assignments.
    if len(matched_roles) != 1:
        return None

    role = matched_roles.pop()

    with _session() as db:
        identity = db.scalar(
            select(ExternalIdentity).where(
                ExternalIdentity.provider == "authentik",
                ExternalIdentity.subject == subject,
            )
        )

        if identity:
            user = db.get(User, identity.user_id)

            if not user or not user.is_active or user.email != email:
                return None

            user.role = role
            user.name = name
            return public_user(user)

        # Never silently link an existing local account by email.
        # Existing accounts require a separate, verified linking process.
        existing_user = db.scalar(select(User).where(User.email == email))
        if existing_user:
            return None

        user = User(
            id=secrets.token_hex(12),
            email=email,
            password_hash="external$authentik",
            name=name,
            role=role,
            affiliation=None,
            is_active=True,
        )
        db.add(user)
        db.flush()

        db.add(
            ExternalIdentity(
                user_id=user.id,
                provider="authentik",
                subject=subject,
            )
        )
        db.flush()

        return public_user(user)


def get_user(user_id: str) -> Optional[dict]:
    with _session() as db:
        user = db.get(User, user_id)
        return public_user(user) if user and user.is_active else None


def list_users() -> list[dict]:
    with _session() as db:
        users = db.scalars(select(User).order_by(User.created_at.desc())).all()
        return [
            {
                **public_user(user),
                "is_active": user.is_active,
                "created_at": user.created_at.isoformat() if user.created_at else None,
            }
            for user in users
        ]


def set_user_active(user_id: str, active: bool) -> bool:
    with _session() as db:
        user = db.get(User, user_id)
        if not user:
            return False
        user.is_active = active
        return True


def create_session(user_id: str) -> tuple[str, str]:
    token = secrets.token_urlsafe(32)
    csrf = secrets.token_urlsafe(24)
    expires = datetime.now(timezone.utc) + timedelta(seconds=SESSION_TTL_SECONDS)
    with _session() as db:
        db.add(
            AuthSession(
                token_hash=hashlib.sha256(token.encode("utf-8")).hexdigest(),
                user_id=user_id,
                csrf_token=csrf,
                expires_at=expires,
            )
        )
    return token, csrf


def _is_expired(value: datetime) -> bool:
    if value is None:
        return True
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value <= datetime.now(timezone.utc)


def session_csrf(token: str) -> Optional[str]:
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    with _session() as db:
        row = db.get(AuthSession, token_hash)
        if not row or _is_expired(row.expires_at):
            return None
        return row.csrf_token


def user_for_session(token: str) -> Optional[dict]:
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    with _session() as db:
        row = db.get(AuthSession, token_hash)
        if not row or _is_expired(row.expires_at):
            return None
        user = db.get(User, row.user_id)
        if not user or not user.is_active:
            return None
        return public_user(user)


def delete_session(token: str) -> None:
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
    with _session() as db:
        db.execute(AuthSession.__table__.delete().where(AuthSession.token_hash == token_hash))


def delete_user_sessions(user_id: str) -> None:
    with _session() as db:
        db.execute(AuthSession.__table__.delete().where(AuthSession.user_id == user_id))
