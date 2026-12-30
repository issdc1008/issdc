
"""FastAPI entrypoint for the ISSDC Virtual Assistant."""

from __future__ import annotations

import hmac
import json
import re
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import Deque, Dict, List, Literal, Optional

from authlib.integrations.starlette_client import OAuth
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, RedirectResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator
from starlette.concurrency import run_in_threadpool
from starlette.middleware.sessions import SessionMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import auth, config
from .api_lms import router as lms_router
from .api_lms_portal import router as lms_portal_router
from .api_portal import router as portal_router
from .api_public import router as public_router
from .context import prepare_context
from .llm import AnswerEngine, LLMError, clean_local_answer, sanitize_citations
from .rag.retriever import Retriever
from .rag.store import KnowledgeBase
from .seed_content import seed_if_empty
from .seed_lms import seed_lms_if_empty


RATE_LIMIT_PER_MINUTE = 30

_request_log: Dict[str, Deque[float]] = defaultdict(deque)
_auth_request_log: Dict[str, Deque[float]] = defaultdict(deque)


# ---------------------------------------------------------------------
# Authentik OpenID Connect configuration
# ---------------------------------------------------------------------

oauth = OAuth()

if config.AUTH_MODE == "authentik":
    if not all(
        [
            config.AUTHENTIK_ISSUER,
            config.AUTHENTIK_CLIENT_ID,
            config.AUTHENTIK_CLIENT_SECRET,
            config.AUTHENTIK_REDIRECT_URI,
            config.SESSION_SECRET,
        ]
    ):
        raise RuntimeError(
            "Authentik configuration is incomplete. "
            "Check the Authentik environment variables."
        )

    issuer = config.AUTHENTIK_ISSUER.rstrip("/") + "/"

    oauth.register(
        name="authentik",
        client_id=config.AUTHENTIK_CLIENT_ID,
        client_secret=config.AUTHENTIK_CLIENT_SECRET,
        server_metadata_url=(
            issuer + ".well-known/openid-configuration"
        ),
        client_kwargs={
            "scope": config.AUTHENTIK_SCOPES,
            "code_challenge_method": "S256",
        },
    )


# ---------------------------------------------------------------------
# Application lifecycle
# ---------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    kb = KnowledgeBase()
    kb.load()

    app.state.kb = kb
    app.state.retriever = Retriever(kb)
    app.state.engine = AnswerEngine()

    auth.init_db()
    seed_if_empty()
    seed_lms_if_empty()
    status = kb.status()

    print(
        f"[startup] knowledge base: {status['chunks']} chunks / "
        f"{status['documents']} documents "
        f"({status['backend']}, {status['embedding_model']})"
    )

    print(f"[startup] answer mode: {app.state.engine.mode}")

    if app.state.engine.mode == "local":
        import threading

        def _warm() -> None:
            from .local_llm import warm_up

            warm_up()

        threading.Thread(target=_warm, daemon=True).start()

    yield


app = FastAPI(
    title="Chat ISSDC API",
    description=(
        "Grounded RAG assistant for the Indian Space Science "
        "Data Center portal."
    ),
    version="1.0.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-CSRF-Token"],
)


# Authlib needs a signed session to temporarily store OAuth state and nonce.
if config.AUTH_MODE == "authentik":
    app.add_middleware(
        SessionMiddleware,
        secret_key=config.SESSION_SECRET,
        same_site="lax",
        https_only=config.AUTHENTIK_REDIRECT_URI.startswith("https://"),
    )


# ---------------------------------------------------------------------
# Request models
# ---------------------------------------------------------------------

class ChatMessage(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str = Field(..., min_length=1, max_length=4000)

    @field_validator("content")
    @classmethod
    def content_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Message content cannot be empty")

        return value


class ChatRequest(BaseModel):
    messages: List[ChatMessage] = Field(
        ...,
        min_length=1,
        max_length=24,
    )

    sessionId: Optional[str] = Field(default=None, max_length=120)
    conversationId: Optional[str] = Field(default=None, max_length=120)


class ChatResponse(BaseModel):
    answer: str
    sources: List[dict]
    mode: Literal["openai", "local", "unavailable"]
    model: Optional[str] = None
    usage: Optional[dict] = None
    retrieved: int
    knowledge: dict
    web_used: bool = False
    web_count: int = 0


class LoginRequest(BaseModel):
    email: str = Field(..., max_length=200)
    password: str = Field(..., max_length=200)

    role: Optional[
        Literal["student", "author", "scientist", "admin"]
    ] = None


class RegisterRequest(BaseModel):
    email: str = Field(..., max_length=200)
    password: str = Field(..., min_length=8, max_length=200)
    name: str = Field(..., min_length=1, max_length=100)

    role: Literal["student", "author", "scientist"]
    affiliation: Optional[str] = Field(default=None, max_length=255)


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    role: Literal["student", "author", "scientist", "admin"]
    affiliation: Optional[str] = None


EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")


# ---------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------

def _client_key(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")

    if forwarded:
        return forwarded.split(",")[0].strip()

    return request.client.host if request.client else "unknown"


def _rate_limited(request: Request) -> bool:
    key = _client_key(request)
    now = time.monotonic()

    bucket = _request_log[key]

    while bucket and now - bucket[0] > 60:
        bucket.popleft()

    if len(bucket) >= RATE_LIMIT_PER_MINUTE:
        return True

    bucket.append(now)

    return False


def _auth_rate_limited(request: Request) -> bool:
    key = _client_key(request)
    now = time.monotonic()

    bucket = _auth_request_log[key]

    while bucket and now - bucket[0] > 60:
        bucket.popleft()

    if len(bucket) >= 10:
        return True

    bucket.append(now)

    return False


def _session_token(request: Request) -> Optional[str]:
    return request.cookies.get(auth.COOKIE_NAME)


def _current_user(request: Request) -> Optional[dict]:
    token = _session_token(request)

    return auth.user_for_session(token) if token else None


def _set_auth_cookies(
    response: Response,
    token: str,
    csrf: str,
    secure: bool,
) -> None:
    response.set_cookie(
        auth.COOKIE_NAME,
        token,
        max_age=auth.SESSION_TTL_SECONDS,
        httponly=True,
        secure=secure,
        samesite="lax",
        path="/",
    )

    response.set_cookie(
        auth.CSRF_COOKIE_NAME,
        csrf,
        max_age=auth.SESSION_TTL_SECONDS,
        httponly=False,
        secure=secure,
        samesite="lax",
        path="/",
    )


def _delete_auth_cookies(
    response: Response,
    secure: bool,
) -> None:
    response.delete_cookie(
        auth.COOKIE_NAME,
        path="/",
        secure=secure,
        samesite="lax",
    )

    response.delete_cookie(
        auth.CSRF_COOKIE_NAME,
        path="/",
        secure=secure,
        samesite="lax",
    )


def _secure_cookies(request: Request) -> bool:
    return (
        request.url.scheme == "https"
        or request.headers.get("x-forwarded-proto") == "https"
    )


def _local_login_allowed() -> bool:
    return not (
        config.AUTH_MODE == "authentik"
        and not config.ALLOW_LOCAL_LOGIN
    )


def _login_redirect(error: str) -> RedirectResponse:
    return RedirectResponse(
        url=f"/#/login?error={error}",
        status_code=303,
    )


# ---------------------------------------------------------------------
# Current user
# ---------------------------------------------------------------------

@app.get("/api/auth/me")
async def auth_me(request: Request) -> dict:
    return {"user": _current_user(request)}


# ---------------------------------------------------------------------
# Authentik login
# ---------------------------------------------------------------------

@app.get("/api/auth/oidc/login")
async def authentik_login(request: Request):
    if config.AUTH_MODE != "authentik":
        raise HTTPException(
            status_code=404,
            detail="Authentik login is not enabled.",
        )

    if _auth_rate_limited(request):
        raise HTTPException(
            status_code=429,
            detail="Too many sign-in attempts. Try again later.",
        )

    client = oauth.create_client("authentik")

    if client is None:
        raise HTTPException(
            status_code=503,
            detail="Authentik login is unavailable.",
        )

    return await client.authorize_redirect(
        request,
        config.AUTHENTIK_REDIRECT_URI,
    )


# ---------------------------------------------------------------------
# Authentik callback
# ---------------------------------------------------------------------

@app.get("/api/auth/oidc/callback")
async def authentik_callback(request: Request):
    if config.AUTH_MODE != "authentik":
        raise HTTPException(
            status_code=404,
            detail="Authentik login is not enabled.",
        )

    client = oauth.create_client("authentik")

    if client is None:
        return _login_redirect("sso_failed")

    callback_stage = "token_exchange"

    try:
        # Authlib validates the OAuth state and OIDC ID token.
        token_data = await client.authorize_access_token(request)

        callback_stage = "userinfo"
        userinfo = token_data.get("userinfo")

        if not userinfo:
            print("[authentik] Callback failed: userinfo missing")
            return _login_redirect("sso_failed")

        subject = userinfo.get("sub")
        email = userinfo.get("email")
        name = userinfo.get("name")
        email_verified = userinfo.get("email_verified")
        groups = userinfo.get("groups", [])

        # Do not accept unverified email addresses or missing identities.
        callback_stage = "claim_validation"
        if (
            not isinstance(subject, str)
            or not subject.strip()
            or not isinstance(email, str)
            or not EMAIL_RE.match(email.strip())
            or not isinstance(name, str)
            or not name.strip()
            or email_verified is not True
            or not isinstance(groups, list)
            or not all(isinstance(group, str) for group in groups)
        ):
            print(
                "[authentik] Claim validation:",
                {
                    "subject_ok": isinstance(subject, str) and bool(subject.strip()),
                    "email_ok": isinstance(email, str) and bool(EMAIL_RE.match(email.strip())) if isinstance(email, str) else False,
                    "name_ok": isinstance(name, str) and bool(name.strip()),
                    "email_verified_true": email_verified is True,
                    "groups_is_list": isinstance(groups, list),
                    "groups_items_are_strings": isinstance(groups, list) and all(isinstance(group, str) for group in groups),
                },
            )
            return _login_redirect("sso_failed")

        callback_stage = "role_assignment"
        # The backend assigns the ISSDC role from approved Authentik groups.
        user = await run_in_threadpool(
            auth.authenticate_authentik_user,
            subject,
            email,
            name,
            groups,
            email_verified,
        )

        if not user:
            return _login_redirect("role_not_assigned")

        callback_stage = "session_creation"
        # Create the normal ISSDC session used by the existing frontend.
        session_token, csrf = await run_in_threadpool(
            auth.create_session,
            user["id"],
        )

        # Clear temporary OAuth state after successful authentication.
        request.session.clear()

        response = RedirectResponse(
            url="/#/",
            status_code=303,
        )

        _set_auth_cookies(
            response,
            session_token,
            csrf,
            _secure_cookies(request),
        )

        return response

    except Exception as exc:
        # Log only the stage and exception class, never credentials or tokens.
        print(
            f"[authentik] Callback exception at "
            f"{callback_stage}: {type(exc).__name__}"
        )
        return _login_redirect("sso_failed")


# ---------------------------------------------------------------------
# Local email/password login
# ---------------------------------------------------------------------

@app.post("/api/auth/login")
async def auth_login(
    payload: LoginRequest,
    request: Request,
) -> JSONResponse:

    if not _local_login_allowed():
        raise HTTPException(
            status_code=403,
            detail="Local login is disabled. Use ISSDC single sign-on.",
        )

    if _auth_rate_limited(request):
        raise HTTPException(
            status_code=429,
            detail="Too many sign-in attempts. Try again later.",
        )

    if (
        not EMAIL_RE.match(payload.email.strip())
        or not payload.password
    ):
        raise HTTPException(
            status_code=400,
            detail="Enter a valid email and password.",
        )

    user = await run_in_threadpool(
        auth.authenticate,
        payload.email,
        payload.password,
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password.",
        )

    if payload.role and user["role"] != payload.role:
        raise HTTPException(
            status_code=403,
            detail=(
                "This account does not belong to "
                "the selected workspace."
            ),
        )

    token, csrf = await run_in_threadpool(
        auth.create_session,
        user["id"],
    )

    response = JSONResponse(
        UserOut(**user).model_dump(mode="json")
    )

    _set_auth_cookies(
        response,
        token,
        csrf,
        _secure_cookies(request),
    )

    return response


# ---------------------------------------------------------------------
# Local registration
# ---------------------------------------------------------------------

@app.post("/api/auth/register")
async def auth_register(
    payload: RegisterRequest,
    request: Request,
) -> JSONResponse:

    if not _local_login_allowed():
        raise HTTPException(
            status_code=403,
            detail="Local registration is disabled.",
        )

    if _auth_rate_limited(request):
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Try again later.",
        )

    if not EMAIL_RE.match(payload.email.strip()):
        raise HTTPException(
            status_code=400,
            detail="Enter a valid email address.",
        )

    user = await run_in_threadpool(
        auth.create_user,
        payload.email,
        payload.password,
        payload.name,
        payload.role,
        payload.affiliation,
    )

    if not user:
        raise HTTPException(
            status_code=409,
            detail="An account with that email already exists.",
        )

    token, csrf = await run_in_threadpool(
        auth.create_session,
        user["id"],
    )

    response = JSONResponse(
        UserOut(**user).model_dump(mode="json")
    )

    _set_auth_cookies(
        response,
        token,
        csrf,
        _secure_cookies(request),
    )

    return response


# ---------------------------------------------------------------------
# Logout
# ---------------------------------------------------------------------

@app.post("/api/auth/logout")
async def auth_logout(request: Request) -> JSONResponse:
    token = _session_token(request)

    if token:
        expected_csrf = auth.session_csrf(token)
        supplied_csrf = request.headers.get("x-csrf-token")

        if (
            expected_csrf
            and supplied_csrf
            and hmac.compare_digest(
                expected_csrf,
                supplied_csrf,
            )
        ):
            await run_in_threadpool(
                auth.delete_session,
                token,
            )

    response = JSONResponse({"status": "ok"})

    _delete_auth_cookies(
        response,
        _secure_cookies(request),
    )

    return response


# ---------------------------------------------------------------------
# Health and knowledge endpoints
# ---------------------------------------------------------------------

@app.get("/api/health")
async def health(request: Request) -> dict:
    kb: KnowledgeBase = request.app.state.kb
    engine: AnswerEngine = request.app.state.engine

    return {
        "status": "ok",
        "assistant": "Chat ISSDC",
        "knowledge": kb.status(),
        "llm": {
            "configured": request.app.state.engine.mode in {"openai", "local"},
            "mode": request.app.state.engine.mode,
            "model": request.app.state.engine.local_model_name
            if request.app.state.engine.mode == "local"
            else (config.OPENAI_MODEL if config.llm_configured else None),
        },
        "web_search": {
            "enabled": config.WEB_SEARCH_ENABLED,
            "max_results": config.WEB_SEARCH_MAX_RESULTS,
        },
    }


@app.get("/api/knowledge")
async def knowledge(request: Request) -> dict:
    kb: KnowledgeBase = request.app.state.kb
    sources = kb.meta.get("sources", [])

    return {
        **kb.status(),
        "sources": sources,
        "maintenance": (
            "Re-run `python -m app.rag.ingest` "
            "to refresh the index."
        ),
    }


# ---------------------------------------------------------------------
# Streaming chat
# ---------------------------------------------------------------------

@app.post("/api/chat/stream")
async def chat_stream(
    payload: ChatRequest,
    request: Request,
) -> StreamingResponse:
    """Stream answer events using server-sent events."""

    if _rate_limited(request):
        raise HTTPException(
            status_code=429,
            detail="Too many messages. Please wait a moment.",
        )

    messages = payload.messages

    if messages[-1].role != "user":
        raise HTTPException(
            status_code=400,
            detail="The last message must be from the user.",
        )

    question = messages[-1].content

    history = [
        message.model_dump()
        for message in messages[:-1]
        if message.role != "system"
    ]

    kb: KnowledgeBase = request.app.state.kb
    retriever: Retriever = request.app.state.retriever
    engine: AnswerEngine = request.app.state.engine

    def emit(event: str, payload_data: dict) -> str:
        return (
            f"data: {json.dumps({'type': event, **payload_data}, ensure_ascii=False)}"
            "\n\n"
        )

    async def event_generator():
        collected: List[str] = []

        try:
            retrieval = await run_in_threadpool(
                prepare_context,
                question,
                history,
                retriever,
            )

            yield emit(
                "meta",
                {
                    "sources": retrieval.sources,
                    "retrieved": (
                        len(retrieval.hits)
                        + retrieval.web_count
                    ),
                    "knowledge": kb.status(),
                    "mode": engine.mode,
                    "web_used": retrieval.web_used,
                    "web_count": retrieval.web_count,
                },
            )

            async for delta in engine.stream_answer(
                question,
                history,
                retrieval,
            ):
                if delta:
                    collected.append(delta)

                    yield emit(
                        "delta",
                        {"text": delta},
                    )

            full_text = "".join(collected).strip()

            if engine.mode == "local":
                full_text = clean_local_answer(
                    full_text,
                    retrieval.context,
                    strict=retrieval.strict_grounding,
                )

                full_text = sanitize_citations(
                    full_text,
                    len(retrieval.sources),
                ).strip()

            yield emit(
                "done",
                {"answer": full_text},
            )

        except LLMError as exc:
            yield emit(
                "error",
                {"detail": str(exc)},
            )

        except Exception as exc:
            print(
                f"[chat/stream] unexpected error: {exc!r}"
            )

            yield emit(
                "error",
                {
                    "detail": (
                        "Something went wrong while preparing "
                        "the answer. Please try again."
                    )
                },
            )

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


# ---------------------------------------------------------------------
# Normal chat
# ---------------------------------------------------------------------

@app.post("/api/chat", response_model=ChatResponse)
async def chat(
    payload: ChatRequest,
    request: Request,
) -> ChatResponse:

    if _rate_limited(request):
        raise HTTPException(
            status_code=429,
            detail="Too many messages. Please wait a moment.",
        )

    messages = payload.messages

    if messages[-1].role != "user":
        raise HTTPException(
            status_code=400,
            detail="The last message must be from the user.",
        )

    question = messages[-1].content

    history = [
        message.model_dump()
        for message in messages[:-1]
        if message.role != "system"
    ]

    kb: KnowledgeBase = request.app.state.kb
    retriever: Retriever = request.app.state.retriever
    engine: AnswerEngine = request.app.state.engine

    try:
        retrieval = await run_in_threadpool(
            prepare_context,
            question,
            history,
            retriever,
        )

        result = await engine.answer(
            question,
            history,
            retrieval,
        )

    except LLMError as exc:
        raise HTTPException(
            status_code=502,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        print(f"[chat] unexpected error: {exc!r}")

        raise HTTPException(
            status_code=500,
            detail=(
                "Something went wrong while preparing "
                "the answer. Please try again."
            ),
        ) from exc

    return ChatResponse(
        answer=str(result["answer"]),
        sources=retrieval.sources,
        mode=result["mode"],
        model=result.get("model"),
        usage=result.get("usage"),
        retrieved=(
            len(retrieval.hits)
            + retrieval.web_count
        ),
        knowledge=kb.status(),
        web_used=retrieval.web_used,
        web_count=retrieval.web_count,
    )


# ---------------------------------------------------------------------
# Error handling
# ---------------------------------------------------------------------

@app.exception_handler(HTTPException)
async def http_exception_handler(
    request: Request,
    exc: HTTPException,
):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
    )


app.include_router(public_router)
app.include_router(lms_router)
app.include_router(portal_router)
app.include_router(lms_portal_router)


class SPAStaticFiles(StaticFiles):
    """Serve built assets and fall back to index.html for client-side routes."""

    async def get_response(self, path: str, scope):
        try:
            return await super().get_response(path, scope)
        except StarletteHTTPException as exc:
            is_client_route = (
                exc.status_code == 404
                and scope.get("method") in ("GET", "HEAD")
                and not path.startswith("api/")
                and "." not in path.rsplit("/", 1)[-1]
            )
            if not is_client_route:
                raise
            return await super().get_response("index.html", scope)


# Serve the production frontend when it has been built.
if config.FRONTEND_DIST.exists():
    app.mount("/", SPAStaticFiles(directory=str(config.FRONTEND_DIST), html=True), name="frontend")
