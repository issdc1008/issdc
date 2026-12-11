#!/usr/bin/env bash
# Start the ISSDC Virtual Assistant backend (FastAPI) and optionally the Vite dev server.
#
#   ./start.sh          -> backend only (serves the built frontend at http://127.0.0.1:8000)
#   ./start.sh dev      -> backend + Vite dev server (http://localhost:5173)
#
# Environment:
#   OPENAI_API_KEY     optional; when set the OpenAI Responses API is used
#   LOCAL_MODEL_PATH   optional; path to a local GGUF model (default: models/qwen2.5-1.5b-instruct-q4_k_m.gguf)
#   PORT               optional; backend port (default 8000)

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-8000}"
BACKEND="$ROOT/backend"
PY="$BACKEND/.venv/bin/python"

if [[ ! -x "$PY" ]]; then
  echo "Backend virtualenv missing. Run:"
  echo "  cd backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt"
  exit 1
fi

# Keep llama.cpp's thread pool predictable. Eight threads is the sweet spot on
# this CPU; more threads add scheduling overhead without faster generation.
export OMP_NUM_THREADS="${OMP_NUM_THREADS:-8}"
# The resolver here is occasionally slow; cap each nameserver lookup so a web
# search can still finish inside WEB_SEARCH_TIMEOUT_SECONDS.
export RES_OPTIONS="${RES_OPTIONS:-timeout:2 attempts:1}"

cleanup() {
  echo ""
  echo "Stopping servers..."
  [[ -n "${BACKEND_PID:-}" ]] && kill "$BACKEND_PID" 2>/dev/null || true
  [[ -n "${FRONTEND_PID:-}" ]] && kill "$FRONTEND_PID" 2>/dev/null || true
  wait 2>/dev/null || true
  exit 0
}
trap cleanup INT TERM

echo "Starting ISSDC Virtual Assistant backend on http://127.0.0.1:${PORT}"
(
  cd "$BACKEND"
  exec .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port "$PORT"
) &
BACKEND_PID=$!

# Wait for the API to answer before continuing.
for _ in $(seq 1 60); do
  if curl -fsS -m 2 "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
    echo "Backend is ready."
    curl -fsS "http://127.0.0.1:${PORT}/api/health" | python3 -m json.tool 2>/dev/null || true
    break
  fi
  sleep 1
done

if [[ "${1:-}" == "dev" ]]; then
  echo ""
  echo "Starting Vite dev server on http://localhost:5173"
  (
    cd "$ROOT/frontend"
    exec npm run dev
  ) &
  FRONTEND_PID=$!
  echo "Open http://localhost:5173  (Ctrl+C to stop both)"
else
  echo "Open http://127.0.0.1:${PORT}/  (Ctrl+C to stop)"
fi

wait
