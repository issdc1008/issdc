# ISSDC production deployment

Target: a single Linux VPS (Ubuntu 22.04/24.04 or Debian 12) running the
FastAPI backend and the built React frontend behind Nginx with a Let's Encrypt
certificate. The assistant runs locally with Qwen2.5-1.5B through llama.cpp;
no external AI API is required or enabled by default.

The examples use these paths and names:

| Item | Value |
| --- | --- |
| Application directory | `/opt/issdc` |
| Service user | `issdc` |
| Environment file | `/etc/issdc/issdc.env` |
| Domain | `issdc.example.org` (replace everywhere) |
| Backend bind address | `127.0.0.1:8000` |
| Database | PostgreSQL `issdc` on localhost |

## 1. Prerequisites

```bash
sudo apt update
sudo apt install -y python3 python3-venv python3-pip nginx certbot \
  postgresql postgresql-contrib build-essential cmake git curl sqlite3
```

DNS: create an `A` (and `AAAA` if applicable) record for the domain pointing at
the VPS before requesting a certificate. Open ports 80 and 443 in the firewall.

## 2. Service user and release directory

```bash
sudo useradd --system --home-dir /opt/issdc --shell /usr/sbin/nologin issdc
sudo mkdir -p /opt/issdc /etc/issdc /var/www/certbot
sudo chown -R issdc:issdc /opt/issdc
```

Clone the repository directly into the (empty) application directory:

```bash
sudo -u issdc git clone <repository-url> /opt/issdc
```

The unit file and the paths below assume the project root is `/opt/issdc`
(`/opt/issdc/backend`, `/opt/issdc/frontend`, `/opt/issdc/models`). If you use a
different layout, adjust `WorkingDirectory`, `ExecStart` and `ReadWritePaths` in
`deploy/issdc.service`, plus the paths in `deploy/backup.sh`.

## 3. Python environment

```bash
cd /opt/issdc/backend
sudo -u issdc python3 -m venv .venv
sudo -u issdc .venv/bin/pip install --upgrade pip
sudo -u issdc .venv/bin/pip install -r requirements.txt
```

`llama-cpp-python` may compile from source. On CPUs without AVX, build it with:

```bash
sudo -u issdc env CMAKE_ARGS="-DGGML_NATIVE=OFF -DLLAMA_NATIVE=OFF" \
  .venv/bin/pip install --force-reinstall --no-cache-dir llama-cpp-python==0.2.90
```

## 4. Model and knowledge base

```bash
sudo mkdir -p /opt/issdc/models
sudo cp models/qwen2.5-1.5b-instruct-q4_k_m.gguf /opt/issdc/models/
sudo chown issdc:issdc /opt/issdc/models/qwen2.5-1.5b-instruct-q4_k_m.gguf
```

The repository includes a generated knowledge-base snapshot (`data/kb.json`).
To rebuild it on the server instead of using the snapshot:

```bash
cd /opt/issdc/backend
sudo -u issdc .venv/bin/python -m app.rag.ingest
```

## 5. PostgreSQL

```bash
sudo -u postgres psql <<'SQL'
CREATE ROLE issdc LOGIN PASSWORD 'CHANGE_ME';
CREATE DATABASE issdc OWNER issdc;
SQL
```

The application creates its own tables on first start. No migration command is
required for a fresh database.

## 6. Environment file

```bash
sudo cp /opt/issdc/deploy/issdc.env.example /etc/issdc/issdc.env
sudo chmod 640 /etc/issdc/issdc.env
sudo chown root:issdc /etc/issdc/issdc.env
sudo editor /etc/issdc/issdc.env
```

Required changes:

- `DATABASE_URL` password and database name.
- `ALLOWED_ORIGINS=https://<your-domain>`.
- `LOCAL_MODEL_PATH=/opt/issdc/models/qwen2.5-1.5b-instruct-q4_k_m.gguf`.
- `LOCAL_MODEL_THREADS` sized to the vCPU count (8–12 is typical).
- Uncomment `ISSDC_ADMIN_EMAIL` and set a strong `ISSDC_ADMIN_PASSWORD`
  (12+ characters) for the first start.

Keep `LOCAL_LLM_ONLY=1`. This ignores any OpenAI key, so production answers
always come from the local Qwen model. After the first successful start, you
can remove the bootstrap admin password from the environment; the account is
already stored in the database.

## 7. Build the frontend

```bash
cd /opt/issdc/frontend
sudo -u issdc npm ci
sudo -u issdc npm run build
```

The backend serves `frontend/dist` when it exists, so Nginx only needs to proxy
to FastAPI. Rebuild the frontend after every UI change and reload the service.

## 8. Seed official content

```bash
cd /opt/issdc/backend
sudo -u issdc .venv/bin/python -m app.seed_content
```

This loads `data/official_content.json` into the content tables. It is
idempotent and updates existing records by ID. Startup also seeds an empty
database, so this step is safe to repeat.

Seed the GYAAN curriculum as well:

```bash
sudo -u issdc .venv/bin/python -m app.seed_lms
```

This loads `data/lms_content.json` into the course, module, lesson and
assessment tables. Learner enrolments, notes and certificates are never
overwritten by the seed command.

Verify official URLs before a release if desired:

```bash
sudo -u issdc .venv/bin/python -m app.seed_content --verify-urls
```

## 9. systemd

```bash
sudo cp /opt/issdc/deploy/issdc.service /etc/systemd/system/issdc.service
sudo systemctl daemon-reload
sudo systemctl enable --now issdc
sudo systemctl status issdc
curl -fsS http://127.0.0.1:8000/api/health | python3 -m json.tool
```

The health response should report `"mode": "local"` and the Qwen model name.
The first start loads the model, which can take up to a minute.

Logs:

```bash
sudo journalctl -u issdc -f
```

## 10. Nginx and HTTPS

Obtain the first certificate with the HTTP-only bootstrap site:

```bash
sudo cp /opt/issdc/deploy/nginx-bootstrap.conf /etc/nginx/sites-available/issdc
sudo ln -sf /etc/nginx/sites-available/issdc /etc/nginx/sites-enabled/issdc
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

sudo certbot certonly --webroot -w /var/www/certbot -d issdc.example.org
```

Then install the HTTPS site:

```bash
sudo cp /opt/issdc/deploy/nginx.conf /etc/nginx/sites-available/issdc
sudo editor /etc/nginx/sites-available/issdc   # replace the domain
sudo nginx -t && sudo systemctl reload nginx
```

Renewal is handled by the `certbot.timer` package unit. Test it with:

```bash
sudo certbot renew --dry-run
```

## 11. Backups

```bash
sudo chmod 700 /opt/issdc/deploy/backup.sh
sudo /opt/issdc/deploy/backup.sh
```

Schedule a daily run with `sudo crontab -e`:

```cron
15 2 * * * /opt/issdc/deploy/backup.sh >> /var/log/issdc-backup.log 2>&1
```

Backups go to `/var/backups/issdc` and are kept for 14 days. Copy them off the
server as well; a backup on the same disk is not disaster recovery.

## 12. Updating a deployment

```bash
cd /opt/issdc
sudo -u issdc git pull
cd backend
sudo -u issdc .venv/bin/pip install -r requirements.txt
cd ../frontend
sudo -u issdc npm ci && sudo -u issdc npm run build
cd ../backend
sudo -u issdc .venv/bin/python -m app.seed_content
sudo systemctl restart issdc
sudo systemctl reload nginx
```

Check `/api/health` and sign in once after each release.

## Operations checklist

- `sudo systemctl status issdc` and `journalctl -u issdc` for application logs.
- `/api/health` for knowledge-base and model status.
- `/etc/issdc/issdc.env` is `640 root:issdc`; never commit it.
- The admin account is created only from the bootstrap variables or with
  `python -m app.create_admin --email ...`.
- Public content is served from the database. Update
  `data/official_content.json`, run the seed command, then reboot/reload as
  needed; requests do not scrape the official site.
- The app does not host or mirror mission data files; download links open the
  official ISSDC/ISRO services.
