# DevOps Agent — Tasks

---

## ✅ D-01 — Docker Compose Local Dev
- All 4 containers running
- Ports remapped, inline env vars
- **Done** — commit `18852ed`

## ✅ D-02 — Alembic Setup
- `alembic/env.py` async-aware
- psycopg2-binary in requirements
- **Done** — commit `18852ed`

## ✅ D-03 — Production Dockerfile
- Multi-stage build, non-root user
- `--reload` removed from CMD
- **Done** — commit `18852ed`

---

## 🔲 D-04 — GitHub Actions CI Pipeline
**Goal:** Run lint + basic import check on every PR to `main`

**Steps:**
1. Create `.github/workflows/ci.yml`
2. Steps:
   - `python -m py_compile` on all backend `.py` files
   - `pip install -r requirements.txt`
   - Run `pytest apps/backend/tests/` (even if empty, just verify no crash)
3. Trigger on: `push` to any branch, `pull_request` to `main`

**Commit:** `chore(devops): GitHub Actions CI — lint + import check`

---

## 🔲 D-05 — Nginx Reverse Proxy Config
**Goal:** Nginx config ready for production that proxies to FastAPI

**Steps:**
1. Create `apps/nginx/nginx.conf`
2. Config:
   - Port 80 → redirect to HTTPS
   - Port 443 → proxy_pass to `http://api:8000`
   - WebSocket upgrade headers for `/ws/` routes
   - Static file serving for frontend build
3. Add `nginx` service to a `docker-compose.prod.yml`

**Commit:** `chore(devops): Nginx reverse proxy config with WS support`

---

## 🔲 D-06 — Production Docker Compose
**Goal:** `docker-compose.prod.yml` ready for server deploy

**Steps:**
1. Create `docker-compose.prod.yml`
2. Use `Dockerfile` (not `.dev`) for api + celery
3. Add `nginx` service
4. Remove port exposures except 80/443
5. Add `restart: always` on all services
6. Document deploy steps in `docs/deploy.md`

**Commit:** `chore(devops): production docker-compose with Nginx`

---

## 🔲 D-07 — Alembic Migration Workflow
**Goal:** Switch from `create_all` to proper Alembic migrations

**Steps:**
1. Generate initial migration: `alembic revision --autogenerate -m "initial schema"`
2. Verify migration file in `alembic/versions/`
3. Update `main.py` lifespan to remove `create_all` (use migrations instead)
4. Document migration commands in README

**Commit:** `chore(devops): switch to Alembic migrations, remove create_all`
