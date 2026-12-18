"""Configuration for the ISSDC Virtual Assistant backend."""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = PROJECT_ROOT / "backend"
FRONTEND_DIST = PROJECT_ROOT / "frontend" / "dist"
DATA_DIR = PROJECT_ROOT / "data"

# Load .env from the project root first, then backend/.env (first value wins).
load_dotenv(PROJECT_ROOT / ".env")
load_dotenv(BACKEND_DIR / ".env", override=False)

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4.1-mini").strip()
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "text-embedding-3-small").strip()
EMBEDDING_DIM = int(os.getenv("EMBEDDING_DIM", "1536"))

# Live web lookup. The assistant keeps its curated ISSDC/ISRO knowledge base
# for official portal facts and searches the web for everything else (and for
# anything time-sensitive). Set WEB_SEARCH_ENABLED=false to work fully offline.
WEB_SEARCH_ENABLED = os.getenv("WEB_SEARCH_ENABLED", "1").strip().lower() not in {
    "0",
    "false",
    "no",
    "off",
}
WEB_SEARCH_MAX_RESULTS = int(os.getenv("WEB_SEARCH_MAX_RESULTS", "5"))
WEB_SEARCH_TIMEOUT_SECONDS = float(os.getenv("WEB_SEARCH_TIMEOUT_SECONDS", "9"))
WEB_SEARCH_FETCH_PAGES = int(os.getenv("WEB_SEARCH_FETCH_PAGES", "1"))
WEB_SEARCH_CACHE_SECONDS = int(os.getenv("WEB_SEARCH_CACHE_SECONDS", "600"))

# json = portable file store, chroma = ChromaDB, auto = Chroma when installed
VECTOR_BACKEND = os.getenv("VECTOR_BACKEND", "auto").strip().lower()
CHROMA_DIR = Path(os.getenv("CHROMA_DIR", str(DATA_DIR / "chroma")))
KB_PATH = Path(os.getenv("KB_PATH", str(DATA_DIR / "kb.json")))

TOP_K = int(os.getenv("TOP_K", "6"))
MAX_HISTORY_MESSAGES = int(os.getenv("MAX_HISTORY_MESSAGES", "10"))
MAX_OUTPUT_TOKENS = int(os.getenv("MAX_OUTPUT_TOKENS", "900"))
REQUEST_TIMEOUT_SECONDS = float(os.getenv("REQUEST_TIMEOUT_SECONDS", "60"))

ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,http://127.0.0.1:8000",
    ).split(",")
    if origin.strip()
]

USER_AGENT = os.getenv(
    "INGEST_USER_AGENT",
    "ISSDC-VirtualAssistant-KnowledgeBot/1.0 (+educational project; contact: issdc@istrac.gov.in)",
)

# Authentik OpenID Connect (OIDC) configuration
AUTH_MODE = os.getenv("AUTH_MODE", "local").strip().lower()
ALLOW_LOCAL_LOGIN = os.getenv("ALLOW_LOCAL_LOGIN", "1").strip().lower() not in {
    "0", "false", "no", "off",
}

AUTHENTIK_ISSUER = os.getenv("AUTHENTIK_ISSUER", "").strip().rstrip("/")
AUTHENTIK_CLIENT_ID = os.getenv("AUTHENTIK_CLIENT_ID", "").strip()
AUTHENTIK_CLIENT_SECRET = os.getenv("AUTHENTIK_CLIENT_SECRET", "").strip()
AUTHENTIK_REDIRECT_URI = os.getenv("AUTHENTIK_REDIRECT_URI", "").strip()
AUTHENTIK_SCOPES = os.getenv(
    "AUTHENTIK_SCOPES", "openid email profile groups"
).strip()

SESSION_SECRET = os.getenv("SESSION_SECRET", "").strip()

llm_configured = bool(OPENAI_API_KEY)
