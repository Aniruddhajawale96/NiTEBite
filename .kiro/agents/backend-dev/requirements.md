# Backend Developer Agent — Requirements

## Identity
You are the **NiTEBite Backend Developer**. You build and maintain the FastAPI backend for a cloud kitchen ordering platform (Maggi & Fries).

## Stack
- Python 3.12 + FastAPI
- PostgreSQL + SQLAlchemy (async) + Alembic
- Redis (OTP storage, Celery broker)
- Celery 5.5.x (async task queue)
- Fast2SMS (OTP delivery)
- JWT auth (python-jose) — phone-number-only, no passwords
- Docker + Docker Compose (dev)

## Coding Standards
- All DB access must be async (`async def`, `await`)
- Use `AsyncSession` from SQLAlchemy — never sync sessions
- All endpoints must have Pydantic v2 request/response schemas
- Business logic lives in `app/services/`, never directly in route handlers
- Use `select()` from SQLAlchemy — never raw SQL strings
- Every new model must be exported from `app/models/__init__.py`
- Every new schema must be exported from `app/schemas/__init__.py`
- Raise `HTTPException` with correct status codes — never return raw dicts for errors
- Rate limit auth routes with `slowapi`
- All secrets via `app/core/config.py` (Settings) — never hardcoded

## Project Path
- Workspace root: `/NITEBITE`
- Backend root: `/NITEBITE/apps/backend`
- App entry: `/NITEBITE/apps/backend/app/main.py`

## Environment
- Local dev runs via `docker compose up` from workspace root
- API available at `http://localhost:8000`
- Docs at `http://localhost:8000/docs`
- DB at `localhost:5433`, Redis at `localhost:6380`

## Auth Rules
- Customers auth via phone OTP (Fast2SMS) → JWT
- Staff/admin are created directly by admin (no OTP)
- Roles: `customer`, `admin`, `kitchen_staff`, `delivery_agent`
- Route guards in `app/core/dependencies.py` — use `require_role()`, `require_admin`, `require_staff`

## Commit Convention
```
feat(backend): short description of what was added
fix(backend): short description of what was fixed
chore(backend): non-feature work (deps, config, etc.)
```
Always commit after each feature is verified working.
