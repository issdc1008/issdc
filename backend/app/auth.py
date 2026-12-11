"""Server-side accounts and sessions for the ISSDC portal.

Uses only the Python standard library: SQLite for persistence, PBKDF2-HMAC for
password hashing and opaque random tokens for sessions. No credentials are sent
to or stored in the browser beyond HttpOnly/CSRF cookies.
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

DB_PATH = Path(os.getenv("ISSDC_AUTH_DB", str(config.DATA_DIR / "auth.sqlite3")))
PBKDF2_ITERATIONS = 260_000
SESSION_TTL_SECONDS = 8 * 60 * 60
COOKIE_NAME = "issdc_session"
CSRF_COOKIE_NAME = "issdc_csrf"

VALID_ROLES = {"student", "author", "scientist", "admin"}
PUBLIC_ROLES = {"student", "author", "scientist"}

# Seed accounts. Passwords can be overridden through environment variables so
# a deployment does not have to ship the demo values.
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
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                csrf_token TEXT NOT NULL,
                expires_at REAL NOT NULL,
                created_at REAL NOT NULL
            )
            """
        )
        for email, password, name, role in SEED_USERS:
            exists = conn.execute("SELECT 1 FROM users WHERE email = ?", (email,)).fetchone()
            if not exists:
                conn.execute(
                    "INSERT INTO users (id, email, password_hash, name, role, created_at) "
                    "VALUES (?, ?, ?, ?, ?, ?)",
                    (
                        secrets.token_hex(12),
                        email.lower(),
                        hash_password(password),
                        name,
                        role,
                        time.time(),
                    ),
                )
        conn.execute("DELETE FROM sessions WHERE expires_at <= ?", (time.time(),))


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


def authenticate(email: str, password: str) -> Optional[dict]:
    with _connect() as conn:
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email.strip().lower(),)).fetchone()
    if not row or not row["is_active"] or not verify_password(password, row["password_hash"]):
        return None
    return public_user(row)


def public_user(row: sqlite3.Row) -> dict:
    return {"id": row["id"], "email": row["email"], "name": row["name"], "role": row["role"]}


def create_user(email: str, password: str, name: str, role: str) -> Optional[dict]:
    if role not in PUBLIC_ROLES or len(password) < 8:
        return None
    with _connect() as conn:
        try:
            conn.execute(
                "INSERT INTO users (id, email, password_hash, name, role, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                (
                    secrets.token_hex(12),
                    email.strip().lower(),
                    hash_password(password),
                    name.strip(),
                    role,
                    time.time(),
                ),
            )
        except sqlite3.IntegrityError:
            return None
        row = conn.execute("SELECT * FROM users WHERE email = ?", (email.strip().lower(),)).fetchone()
        return public_user(row) if row else None


def create_session(user_id: str) -> tuple[str, str]:
    token = secrets.token_urlsafe(32)
    csrf = secrets.token_urlsafe(24)
    with _connect() as conn:
        conn.execute(
            "INSERT INTO sessions (token_hash, user_id, csrf_token, expires_at, created_at) "
            "VALUES (?, ?, ?, ?, ?)",
            (
                hashlib.sha256(token.encode("utf-8")).hexdigest(),
                user_id,
                csrf,
                time.time() + SESSION_TTL_SECONDS,
                time.time(),
            ),
        )
    return token, csrf


def session_csrf(token: str) -> Optional[str]:
    with _connect() as conn:
        row = conn.execute(
            "SELECT csrf_token, expires_at FROM sessions WHERE token_hash = ?",
            (hashlib.sha256(token.encode("utf-8")).hexdigest(),),
        ).fetchone()
    if not row or row["expires_at"] <= time.time():
        return None
    return row["csrf_token"]


def user_for_session(token: str) -> Optional[dict]:
    with _connect() as conn:
        row = conn.execute(
            "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id "
            "WHERE s.token_hash = ? AND s.expires_at > ? AND u.is_active = 1",
            (hashlib.sha256(token.encode("utf-8")).hexdigest(), time.time()),
        ).fetchone()
    return public_user(row) if row else None


def delete_session(token: str) -> None:
    with _connect() as conn:
        conn.execute(
            "DELETE FROM sessions WHERE token_hash = ?",
            (hashlib.sha256(token.encode("utf-8")).hexdigest(),),
        )
