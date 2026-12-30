
"""Configuration for the ISSDC Virtual Assistant backend."""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv


PROJECT_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = PROJECT_ROOT / "backend"
FRONTEND_DIST = PROJECT_ROOT / "frontend" / "dist"
DATA_DIR = PROJECT_ROOT / "data"


# Load .env from the project root first, then backend/.env.
load_dotenv(PROJECT_ROOT / ".env")
load_dotenv(BACKEND_DIR / ".env", override=False)

# Production runs the local Qwen model only. Set LOCAL_LLM_ONLY=0 explicitly
# to allow the optional OpenAI backend during development.
LOCAL_LLM_ONLY = os.getenv("LOCAL_LLM_ONLY", "1").strip().lower() not in {
    "0",
    "false",
    "no",
    "off",
}
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_ENABLED = bool(OPENAI_API_KEY) and not LOCAL_LLM_ONLY
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini").strip()
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "text-embedding-3-small").strip()
EMBEDDING_DIM = int(os.getenv("EMBEDDING_DIM", "1536"))

# Live web lookup.
WEB_SEARCH_ENABLED = (
    os.getenv("WEB_SEARCH_ENABLED", "1").strip().lower()
    not in {"0", "false", "no", "off"}
)

WEB_SEARCH_MAX_RESULTS = int(
    os.getenv("WEB_SEARCH_MAX_RESULTS", "5")
)

WEB_SEARCH_TIMEOUT_SECONDS = float(
    os.getenv("WEB_SEARCH_TIMEOUT_SECONDS", "9")
)

WEB_SEARCH_FETCH_PAGES = int(
    os.getenv("WEB_SEARCH_FETCH_PAGES", "1")
)

WEB_SEARCH_CACHE_SECONDS = int(
    os.getenv("WEB_SEARCH_CACHE_SECONDS", "600")
)


# Knowledge base and vector database.
VECTOR_BACKEND = os.getenv(
    "VECTOR_BACKEND",
    "auto",
).strip().lower()

CHROMA_DIR = Path(
    os.getenv(
        "CHROMA_DIR",
        str(DATA_DIR / "chroma"),
    )
)

KB_PATH = Path(
    os.getenv(
        "KB_PATH",
        str(DATA_DIR / "kb.json"),
    )
)


# Retrieval and response configuration.
TOP_K = int(os.getenv("TOP_K", "6"))

MAX_HISTORY_MESSAGES = int(
    os.getenv("MAX_HISTORY_MESSAGES", "10")
)

MAX_OUTPUT_TOKENS = int(
    os.getenv("MAX_OUTPUT_TOKENS", "900")
)

REQUEST_TIMEOUT_SECONDS = float(
    os.getenv("REQUEST_TIMEOUT_SECONDS", "60")
)


# CORS configuration.
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        (
            "http://localhost:5173,"
            "http://127.0.0.1:5173,"
            "http://localhost:8000,"
            "http://127.0.0.1:8000"
        ),
    ).split(",")
    if origin.strip()
]


# User agent for knowledge-base ingestion.
USER_AGENT = os.getenv(
    "INGEST_USER_AGENT",
    (
        "ISSDC-VirtualAssistant-KnowledgeBot/1.0 "
        "(+educational project; "
        "contact: issdc@istrac.gov.in)"
    ),
)


# ---------------------------------------------------------
# Authentik OpenID Connect configuration
# ---------------------------------------------------------

AUTH_MODE = os.getenv(
    "AUTH_MODE",
    "local",
).strip().lower()

if AUTH_MODE not in {"local", "authentik"}:
    raise ValueError(
        "AUTH_MODE must be either 'local' or 'authentik'."
    )


ALLOW_LOCAL_LOGIN = (
    os.getenv("ALLOW_LOCAL_LOGIN", "1").strip().lower()
    not in {"0", "false", "no", "off"}
)


AUTHENTIK_ISSUER = os.getenv(
    "AUTHENTIK_ISSUER",
    "",
).strip().rstrip("/")

AUTHENTIK_CLIENT_ID = os.getenv(
    "AUTHENTIK_CLIENT_ID",
    "",
).strip()

AUTHENTIK_CLIENT_SECRET = os.getenv(
    "AUTHENTIK_CLIENT_SECRET",
    "",
).strip()

AUTHENTIK_REDIRECT_URI = os.getenv(
    "AUTHENTIK_REDIRECT_URI",
    "",
).strip()

AUTHENTIK_SCOPES = os.getenv(
    "AUTHENTIK_SCOPES",
    "openid email profile groups",
).strip()


# Starlette session signing secret.
SESSION_SECRET = os.getenv(
    "SESSION_SECRET",
    "",
).strip()


# Validate Authentik configuration when SSO is enabled.
if AUTH_MODE == "authentik":
    if not AUTHENTIK_ISSUER:
        raise ValueError(
            "AUTHENTIK_ISSUER must be configured when Authentik is enabled."
        )

    if not AUTHENTIK_CLIENT_ID:
        raise ValueError(
            "AUTHENTIK_CLIENT_ID must be configured when Authentik is enabled."
        )

    if not AUTHENTIK_CLIENT_SECRET:
        raise ValueError(
            "AUTHENTIK_CLIENT_SECRET must be configured when Authentik is enabled."
        )

    if not AUTHENTIK_REDIRECT_URI:
        raise ValueError(
            "AUTHENTIK_REDIRECT_URI must be configured when Authentik is enabled."
        )

    if not AUTHENTIK_REDIRECT_URI.startswith(("http://", "https://")):
        raise ValueError(
            "AUTHENTIK_REDIRECT_URI must be a valid HTTP or HTTPS URL."
        )

    if not SESSION_SECRET:
        raise ValueError(
            "SESSION_SECRET must be configured when Authentik is enabled."
        )


# OpenAI availability.
llm_configured = OPENAI_ENABLED
