
"""FastAPI entrypoint for the ISSDC Virtual Assistant."""

from __future__ import annotations

import hmac
import json
import re
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import Deque, Dict, List, Literal, Optional

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator
from starlette.concurrency import run_in_threadpool
from starlette.middleware.sessions import SessionMiddleware

from . import auth, config
from .context import prepare_context
from .llm import AnswerEngine, LLMError, clean_local_answer, sanitize_citations
from .rag.retriever import Retriever
from .rag.store import KnowledgeBase


RATE_LIMIT_PER_MINUTE = 30

_request_log: Dict[str, Deque[float]] = defaultdict(deque)
_auth_request_log: Dict[str, Deque[float]] = defaultdict(deque)


@asynccontextmanager
async def lifespan(app: FastAPI):
    kb = KnowledgeBase()
    kb.load()

    app.state.kb = kb
    app.state.retriever = Retriever(kb)
    app.state.engine = AnswerEngine()

    auth.init_db()

    status = kb.status()

    print(
        f"[startup] knowledge base: {status['chunks']} chunks / "
        f"{status['documents']} documents "
        f"({status['backend']}, {status['embedding_model']})"
    )

    print(f"[startup] answer mode: {app.state.engine.mode}")

    # Pre-load the local model in the background so the first question is fast.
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
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "X-CSRF-Token"],
)


# Enable signed server-side session support when Authentik is enabled.
if config.AUTH_MODE == "authentik":
    if not config.SESSION_SECRET:
        raise RuntimeError(
            "SESSION_SECRET must be configured when Authentik is enabled."
        )

    app.add_middleware(
        SessionMiddleware,
        secret_key=config.SESSION_SECRET,
        same_site="lax",
        https_only=config.AUTHENTIK_REDIRECT_URI.startswith("https://"),
    )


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
    mode: Literal["openai", "local", "demo"]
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


class UserOut(BaseModel):
    id: str
    email: str
    name: str

    role: Literal["student", "author", "scientist", "admin"]


EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")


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
    response: JSONResponse,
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
    response: JSONResponse,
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


@app.get("/api/auth/me")
async def auth_me(request: Request) -> dict:
    # Return a null user for visitors who are not signed in.
    return {"user": _current_user(request)}


@app.post("/api/auth/login")
async def auth_login(
    payload: LoginRequest,
    request: Request,
) -> JSONResponse:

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


@app.post("/api/auth/register")
async def auth_register(
    payload: RegisterRequest,
    request: Request,
) -> JSONResponse:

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


@app.get("/api/health")
async def health(request: Request) -> dict:
    kb: KnowledgeBase = request.app.state.kb
    engine: AnswerEngine = request.app.state.engine

    return {
        "status": "ok",
        "assistant": "Chat ISSDC",
        "knowledge": kb.status(),
        "llm": {
            "configured": engine.mode != "demo",
            "mode": engine.mode,
            "model": (
                engine.local_model_name
                if engine.mode == "local"
                else (
                    config.OPENAI_MODEL
                    if config.llm_configured
                    else None
                )
            ),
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


@app.exception_handler(HTTPException)
async def http_exception_handler(
    request: Request,
    exc: HTTPException,
):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
    )


# Serve the frontend when its production build is available.
if config.FRONTEND_DIST.exists():
    app.mount(
        "/",
        StaticFiles(
            directory=str(config.FRONTEND_DIST),
            html=True,
        ),
        name="frontend",
    )
