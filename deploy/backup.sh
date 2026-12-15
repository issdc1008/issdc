#!/usr/bin/env bash
# Back up the ISSDC database and runtime data. Intended for a daily root cron:
#   15 2 * * * /opt/issdc/deploy/backup.sh >> /var/log/issdc-backup.log 2>&1
set -euo pipefail

ENV_FILE="${ISSDC_ENV_FILE:-/etc/issdc/issdc.env}"
APP_ROOT="${ISSDC_APP_ROOT:-/opt/issdc}"
BACKUP_DIR="${ISSDC_BACKUP_DIR:-/var/backups/issdc}"
KEEP_DAYS="${ISSDC_BACKUP_KEEP_DAYS:-14}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"

# Load the service environment. The file is systemd-style key=value syntax,
# so read it line by line instead of executing it as a shell script.
while IFS='=' read -r key value; do
  [[ "$key" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || continue
  value="${value%$'\r'}"
  value="${value%\"}"
  value="${value#\"}"
  value="${value%\'}"
  value="${value#\'}"
  export "$key=$value"
done < "$ENV_FILE"

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "DATABASE_URL is missing from $ENV_FILE" >&2
  exit 1
fi

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

if [[ "${DATABASE_URL:-}" == postgresql* ]]; then
  PG_URL="${DATABASE_URL/postgresql+psycopg:/postgresql:}"
  pg_dump --no-owner --no-privileges "$PG_URL" | gzip -9 > "$BACKUP_DIR/issdc-db-$STAMP.sql.gz"
  echo "database: $BACKUP_DIR/issdc-db-$STAMP.sql.gz"
else
  SQLITE_PATH="${DATABASE_URL#sqlite:///}"
  SQLITE_PATH="${SQLITE_PATH#sqlite://}"
  if [[ "$SQLITE_PATH" != /* ]]; then
    SQLITE_PATH="$APP_ROOT/$SQLITE_PATH"
  fi
  "$APP_ROOT/backend/.venv/bin/python" - "$SQLITE_PATH" "$BACKUP_DIR/issdc-db-$STAMP.sqlite3" <<'PY'
import sqlite3
import sys
from contextlib import closing

source_path, target_path = sys.argv[1], sys.argv[2]
with closing(sqlite3.connect(source_path)) as source, closing(
    sqlite3.connect(target_path)
) as target:
    source.backup(target)
PY
  echo "database: $BACKUP_DIR/issdc-db-$STAMP.sqlite3"
fi

tar -C "$APP_ROOT" \
  --exclude='data/*.db' --exclude='data/*.db-*' \
  --exclude='data/*.sqlite3' --exclude='data/*.sqlite3-*' \
  --exclude='data/cache' --exclude='data/chroma' \
  -czf "$BACKUP_DIR/issdc-data-$STAMP.tar.gz" data
echo "data:     $BACKUP_DIR/issdc-data-$STAMP.tar.gz"

find "$BACKUP_DIR" -maxdepth 1 -type f \( -name 'issdc-db-*' -o -name 'issdc-data-*' \) \
  -mtime "+$KEEP_DAYS" -delete
