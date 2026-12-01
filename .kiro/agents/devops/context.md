# DevOps Agent — Context

## Current Infrastructure State

### Local Dev (Docker Compose)
- `docker compose up` from repo root
- `docker-compose.yml` uses `Dockerfile.dev` for api + celery worker
- Env vars passed inline (no `env_file` — NTFS mount issue)
- Ports remapped: DB → 5433, Redis → 6380 (host ports 5432/6379 occupied)

### Containers
| Name | Image | Purpose |
|------|-------|---------|
| `nitebite_api` | `Dockerfile.dev` | FastAPI + uvicorn --reload |
| `nitebite_db` | `postgres:16-alpine` | Primary database |
| `nitebite_redis` | `redis:7-alpine` | OTP cache + Celery broker |
| `nitebite_celery` | `Dockerfile.dev` | Background task worker |

### Key Dependency Constraints
- `redis==5.2.1` — Kombu (Celery transport) caps Redis at `<=5.2.1`
- `celery==5.5.3` — required for Redis 5.x compat
- `psycopg2-binary` — required for Alembic (sync migrations) even though app uses asyncpg

### Alembic Migrations
- Located at `apps/backend/alembic/`
- Run migrations: `docker exec nitebite_api alembic upgrade head`
- Create new migration: `docker exec nitebite_api alembic revision --autogenerate -m "description"`
- Currently: tables created via SQLAlchemy `create_all` on startup (dev only)
- Production should use Alembic migrations

## GitHub Repo
`https://github.com/Aniruddhajawale96/NiTEBite.git`

## Production Deploy Target (planned)
- Single VPS (Hetzner/DigitalOcean)
- Nginx as reverse proxy (port 80/443 → 8000)
- SSL via Let's Encrypt / Certbot
- Production docker-compose with `Dockerfile` (not `.dev`)
- Env vars injected via GitHub Actions secrets
