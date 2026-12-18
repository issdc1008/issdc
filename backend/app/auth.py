
"""Server-side accounts and sessions for the ISSDC portal.

Uses SQLite for persistence, PBKDF2-HMAC for password hashing,
and opaque random tokens for sessions.

Supports both local authentication and Authentik SSO identities.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import os
import secrets
import sqlite3
import time
from pathlib import Path
from typing import Optional

from . import config


DB_PATH = Path(
    os.getenv(
        "ISSDC_AUTH_DB",
        str(config.DATA_DIR / "auth.sqlite3"),
    )
)

PBKDF2_ITERATIONS = 260_000
SESSION_TTL_SECONDS = 8 * 60 * 60

COOKIE_NAME = "issdc_session"
CSRF_COOKIE_NAME = "issdc_csrf"

VALID_ROLES = {"student", "author", "scientist", "admin"}
PUBLIC_ROLES = {"student", "author", "scientist"}

# Authentik group names must match these values.
AUTHENTIK_ROLE_GROUPS = {
    "issdc-student": "student",
    "issdc-author": "author",
    "issdc-scientist": "scientist",
    "issdc-admin": "admin",
}

# Seed accounts retained for existing local/demo authentication.
SEED_USERS = [
    (
        "student@gmail.com",
        os.getenv("ISSDC_STUDENT_PASSWORD", "student@123"),
        "Student",
        "student",
    ),
    (
        "author@gmail.com",
        os.getenv("ISSDC_AUTHOR_PASSWORD", "author@123"),
        "Author",
        "author",
    ),
    (
        "scientist@gmail.com",
        os.getenv("ISSDC_SCIENTIST_PASSWORD", "scientist@123"),
        "Scientist",
        "scientist",
    ),
    (
        "admin@gmail.com",
        os.getenv("ISSDC_ADMIN_PASSWORD", "admin@123"),
        "Administrator",
        "admin",
    ),
]


def _connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")

    return conn


def init_db() -> None:
    """Create authentication tables and safely migrate existing databases."""

    with _connect() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                name TEXT NOT NULL,
                role TEXT NOT NULL,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at REAL NOT NULL
            )
            """
        )

        # Add the Authentik subject column to existing databases.
        columns = {
            row["name"]
            for row in conn.execute(
                "PRAGMA table_info(users)"
            ).fetchall()
        }

        if "authentik_sub" not in columns:
            conn.execute(
                "ALTER TABLE users ADD COLUMN authentik_sub TEXT"
            )

        conn.execute(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS
            idx_users_authentik_sub
            ON users(authentik_sub)
            WHERE authentik_sub IS NOT NULL
            """
        )

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL
                    REFERENCES users(id) ON DELETE CASCADE,
                csrf_token TEXT NOT NULL,
                expires_at REAL NOT NULL,
                created_at REAL NOT NULL
            )
            """
        )

        for email, password, name, role in SEED_USERS:
            exists = conn.execute(
                "SELECT 1 FROM users WHERE email = ?",
                (email,),
            ).fetchone()

            if not exists:
                conn.execute(
                    """
                    INSERT INTO users (
                        id,
                        email,
                        password_hash,
                        name,
                        role,
                        created_at
                    )
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (
                        secrets.token_hex(12),
                        email.lower(),
                        hash_password(password),
                        name,
                        role,
                        time.time(),
                    ),
                )

        conn.execute(
            "DELETE FROM sessions WHERE expires_at <= ?",
            (time.time(),),
        )


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)

    derived = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt,
        PBKDF2_ITERATIONS,
    )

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

        return hmac.compare_digest(
            derived,
            base64.b64decode(hash_b64),
        )

    except (ValueError, TypeError):
        return False


def authenticate(
    email: str,
    password: str,
) -> Optional[dict]:
    with _connect() as conn:
        row = conn.execute(
            "SELECT * FROM users WHERE email = ?",
            (email.strip().lower(),),
        ).fetchone()

    if (
        not row
        or not row["is_active"]
        or not verify_password(password, row["password_hash"])
    ):
        return None

    return public_user(row)


def public_user(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "email": row["email"],
        "name": row["name"],
        "role": row["role"],
    }


def create_user(
    email: str,
    password: str,
    name: str,
    role: str,
) -> Optional[dict]:
    if role not in PUBLIC_ROLES or len(password) < 8:
        return None

    normalized_email = email.strip().lower()

    with _connect() as conn:
        try:
            conn.execute(
                """
                INSERT INTO users (
                    id,
                    email,
                    password_hash,
                    name,
                    role,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    secrets.token_hex(12),
                    normalized_email,
                    hash_password(password),
                    name.strip(),
                    role,
                    time.time(),
                ),
            )

        except sqlite3.IntegrityError:
            return None

        row = conn.execute(
            "SELECT * FROM users WHERE email = ?",
            (normalized_email,),
        ).fetchone()

        return public_user(row) if row else None


def role_from_authentik_groups(groups: list[str]) -> Optional[str]:
    """Resolve an ISSDC role from Authentik group claims.

    Exactly one recognized ISSDC role group must be present.
    """

    if not isinstance(groups, list):
        return None

    matched_roles = {
        AUTHENTIK_ROLE_GROUPS[group]
        for group in groups
        if isinstance(group, str)
        and group in AUTHENTIK_ROLE_GROUPS
    }

    if len(matched_roles) != 1:
        return None

    return matched_roles.pop()


def authenticate_authentik_user(
    subject: str,
    email: str,
    name: str,
    groups: list[str],
    email_verified: bool,
) -> Optional[dict]:
    """Find or provision a user from a verified Authentik identity.

    The Authentik subject is the stable external identity identifier.
    An existing local account can only be linked when Authentik confirms
    that its email address is verified.

    A single recognized ISSDC role group is required.
    """

    subject = subject.strip()
    normalized_email = email.strip().lower()
    name = name.strip()

    if (
        not subject
        or not normalized_email
        or not name
        or email_verified is not True
    ):
        return None

    role = role_from_authentik_groups(groups)

    if role not in VALID_ROLES:
        return None

    with _connect() as conn:
        # First, find an account already linked to this Authentik identity.
        row = conn.execute(
            """
            SELECT *
            FROM users
            WHERE authentik_sub = ?
            """,
            (subject,),
        ).fetchone()

        if row:
            if not row["is_active"]:
                return None

            # Do not silently change the email of an existing identity.
            if row["email"].lower() != normalized_email:
                return None

            # Apply the role assigned by the trusted Authentik group.
            conn.execute(
                """
                UPDATE users
                SET name = ?, role = ?
                WHERE id = ?
                """,
                (name, role, row["id"]),
            )

            updated = conn.execute(
                "SELECT * FROM users WHERE id = ?",
                (row["id"],),
            ).fetchone()

            return public_user(updated) if updated else None

        # If the email already exists, link only the verified identity.
        existing = conn.execute(
            """
            SELECT *
            FROM users
            WHERE email = ?
            """,
            (normalized_email,),
        ).fetchone()

        if existing:
            if not existing["is_active"]:
                return None

            # Never replace an existing different Authentik identity.
            if existing["authentik_sub"] not in (None, subject):
                return None

            conn.execute(
                """
                UPDATE users
                SET authentik_sub = ?,
                    name = ?,
                    role = ?
                WHERE id = ?
                """,
                (
                    subject,
                    name,
                    role,
                    existing["id"],
                ),
            )

            updated = conn.execute(
                "SELECT * FROM users WHERE id = ?",
                (existing["id"],),
            ).fetchone()

            return public_user(updated) if updated else None

        # Create a new SSO account with a random unusable local password.
        random_password = secrets.token_urlsafe(48)

        try:
            conn.execute(
                """
                INSERT INTO users (
                    id,
                    email,
                    password_hash,
                    name,
                    role,
                    is_active,
                    created_at,
                    authentik_sub
                )
                VALUES (?, ?, ?, ?, ?, 1, ?, ?)
                """,
                (
                    secrets.token_hex(12),
                    normalized_email,
                    hash_password(random_password),
                    name,
                    role,
                    time.time(),
                    subject,
                ),
            )

        except sqlite3.IntegrityError:
            return None

        row = conn.execute(
            """
            SELECT *
            FROM users
            WHERE authentik_sub = ?
            """,
            (subject,),
        ).fetchone()

        return public_user(row) if row else None


def create_session(user_id: str) -> tuple[str, str]:
    token = secrets.token_urlsafe(32)
    csrf = secrets.token_urlsafe(24)

    with _connect() as conn:
        conn.execute(
            """
            INSERT INTO sessions (
                token_hash,
                user_id,
                csrf_token,
                expires_at,
                created_at
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                hashlib.sha256(
                    token.encode("utf-8")
                ).hexdigest(),
                user_id,
                csrf,
                time.time() + SESSION_TTL_SECONDS,
                time.time(),
            ),
        )

    return token, csrf


def session_csrf(token: str) -> Optional[str]:
    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    with _connect() as conn:
        row = conn.execute(
            """
            SELECT csrf_token, expires_at
            FROM sessions
            WHERE token_hash = ?
            """,
            (token_hash,),
        ).fetchone()

    if not row or row["expires_at"] <= time.time():
        return None

    return row["csrf_token"]


def user_for_session(token: str) -> Optional[dict]:
    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    with _connect() as conn:
        row = conn.execute(
            """
            SELECT u.*
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token_hash = ?
              AND s.expires_at > ?
              AND u.is_active = 1
            """,
            (token_hash, time.time()),
        ).fetchone()

    return public_user(row) if row else None


def delete_session(token: str) -> None:
    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    with _connect() as conn:
        conn.execute(
            "DELETE FROM sessions WHERE token_hash = ?",
            (token_hash,),
        )
