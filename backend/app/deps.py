"""Shared request dependencies: authentication, CSRF and role checks."""

from __future__ import annotations

import hmac
from typing import Optional

from fastapi import HTTPException, Request

from . import auth


def current_user(request: Request) -> Optional[dict]:
    token = request.cookies.get(auth.COOKIE_NAME)
    return auth.user_for_session(token) if token else None


def require_user(request: Request) -> dict:
    user = current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Sign in to continue.")
    return user


def require_csrf(request: Request) -> None:
    token = request.cookies.get(auth.COOKIE_NAME)
    if not token:
        raise HTTPException(status_code=401, detail="Sign in to continue.")
    expected = auth.session_csrf(token)
    supplied = request.headers.get("x-csrf-token", "")
    if not expected or not supplied or not hmac.compare_digest(expected, supplied):
        raise HTTPException(status_code=403, detail="Your session security token is missing or invalid.")


def require_roles(request: Request, *roles: str) -> dict:
    user = require_user(request)
    if user["role"] not in roles:
        raise HTTPException(status_code=403, detail="You do not have access to this workspace.")
    return user


def admin_user(request: Request) -> dict:
    return require_roles(request, "admin")
