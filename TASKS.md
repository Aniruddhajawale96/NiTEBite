# NiTEBite — Task Board

> This file is the single source of truth for all ongoing work.
> Update your task status and push before starting work. Pull before picking up a new task.
> **Convention:** one person owns one task at a time. Claim it by putting your name + date in the `Owner` field.

---

## 🔴 Rules

- **Before starting:** `git pull` → claim the task (add your name) → `git push`
- **While working:** commit often with `feat/fix/chore: <what you did>`
- **When done:** mark ✅, fill `Completed`, push
- **Blocked?** Mark 🔴 BLOCKED and add a note in the Comments column

---

## 📦 Backend — FastAPI

| # | Feature | Status | Owner | Branch | Started | Completed | Notes |
|---|---------|--------|-------|--------|---------|-----------|-------|
| B-01 | Environment: Docker stack boots, /health responds | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | All 4 containers running |
| B-02 | Auth: send OTP via Fast2SMS, verify OTP, return JWT | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | SMS mock in dev; dev peek endpoint added |
| B-03 | Profile: get/update profile, add/edit/delete addresses | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Depends on B-02 |
| B-04 | Menu (public): list categories + items, filters | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | — |
| B-05 | Admin Menu: CRUD categories, items, toggle availability | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Depends on B-02 (admin JWT) |
| B-06 | Cart: add/update/remove items, clear cart | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Depends on B-02, B-04 |
| B-07 | Orders: place, view, cancel, admin status updates | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Depends on B-06 |
| B-08 | Coupons: create, apply, validate, expire | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Depends on B-07; per-user limit bug fixed |
| B-09 | QR: generate QR per user, validate QR token → JWT | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Depends on B-02 |
| B-10 | WebSocket: real-time order tracking + admin live feed | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Depends on B-07 |
| B-11 | Analytics: dashboard summary, revenue, popular items | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Depends on B-07 |

---

## 🎨 Frontend — Framer / Custom

| # | Feature | Status | Owner | Branch | Started | Completed | Notes |
|---|---------|--------|-------|--------|---------|-----------|-------|
| F-01 | Landing page (Framer export / static) | ⬜ Todo | — | feat/landing | — | — | Framer site: modest-vision-501425 |
| F-02 | Auth screen: phone input + OTP entry | ⬜ Todo | — | feat/auth-ui | — | — | Depends on B-02 |
| F-03 | Menu browsing page | ⬜ Todo | — | feat/menu-ui | — | — | Depends on B-04 |
| F-04 | Cart + Checkout flow | ⬜ Todo | — | feat/cart-ui | — | — | Depends on B-06, B-08 |
| F-05 | Order tracking page (live status via WS) | ⬜ Todo | — | feat/order-ui | — | — | Depends on B-10 |
| F-06 | Profile + Addresses page | ⬜ Todo | — | feat/profile-ui | — | — | Depends on B-03 |
| F-07 | QR scan landing page (/qr-login) | ⬜ Todo | — | feat/qr-ui | — | — | Depends on B-09 |

---

## 🛠 Admin Dashboard

| # | Feature | Status | Owner | Branch | Started | Completed | Notes |
|---|---------|--------|-------|--------|---------|-----------|-------|
| A-01 | Admin login (phone OTP, role check) | ⬜ Todo | — | feat/admin-login | — | — | Depends on B-02 |
| A-02 | Live orders board (WebSocket) | ⬜ Todo | — | feat/admin-orders | — | — | Depends on B-10 |
| A-03 | Menu management UI | ⬜ Todo | — | feat/admin-menu-ui | — | — | Depends on B-05 |
| A-04 | Customer management page | ⬜ Todo | — | feat/admin-customers | — | — | Depends on B-02 |
| A-05 | Analytics dashboard | ⬜ Todo | — | feat/admin-analytics | — | — | Depends on B-11 |
| A-06 | Coupon management | ⬜ Todo | — | feat/admin-coupons | — | — | Depends on B-08 |
| A-07 | Staff management | ⬜ Todo | — | feat/admin-staff | — | — | Depends on B-02 |

---

## 🔧 DevOps / Infra

| # | Task | Status | Owner | Branch | Started | Completed | Notes |
|---|------|--------|-------|--------|---------|-----------|-------|
| D-01 | Docker Compose local dev setup | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Ports 8000, 5433, 6380 |
| D-02 | Alembic migrations setup | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | env.py async-aware |
| D-03 | Production Dockerfile (multi-stage, non-root) | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Dockerfile (prod) |
| D-04 | CI/CD pipeline (GitHub Actions) | ⬜ Todo | — | feat/ci | — | — | lint + test on PR |
| D-05 | Nginx reverse proxy config | ⬜ Todo | — | feat/nginx | — | — | For production deploy |
| D-06 | Environment secrets management (.env → prod vault) | ⬜ Todo | — | feat/secrets | — | — | — |

---

## 🗄 Database

| # | Task | Status | Owner | Branch | Started | Completed | Notes |
|---|------|--------|-------|--------|---------|-----------|-------|
| DB-01 | Initial schema (models) | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | 8 tables |
| DB-02 | Initial Alembic migration | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | be2e648424ef |
| DB-03 | Seed data script | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | seed.py idempotent |
| DB-04 | Performance indexes | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | 56163805089b, EXPLAIN-verified |
| DB-05 | order_ratings table | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | b9928685298e, one rating/order |

---

## 🐛 Bug Tracker

| # | Bug | Severity | Status | Found By | Fixed In | Notes |
|---|-----|----------|--------|----------|----------|-------|
| BUG-01 | `psycopg2-binary` missing from requirements | BLOCKER | ✅ Fixed | Kiro | 18852ed | Alembic couldn't run |
| BUG-02 | `redis==5.0.4` incompatible with Celery/Kombu | BLOCKER | ✅ Fixed | Kiro | 18852ed | Pinned to 5.2.1 |
| BUG-03 | `celery==5.4.0` caps Redis < 6.0 | BLOCKER | ✅ Fixed | Kiro | 18852ed | Upgraded to 5.5.3 |
| BUG-04 | `--reload` in production Dockerfile CMD | HIGH | ✅ Fixed | Kiro | 18852ed | Moved to Dockerfile.dev |
| BUG-05 | `item_count` on `OrderListResponse` has no ORM attr | HIGH | ✅ Fixed | Kiro | 18852ed | Removed field |
| BUG-06 | `delivery_agent` relationship missing `back_populates` | MEDIUM | ✅ Fixed | Kiro | 18852ed | SAWarning at startup |
| BUG-07 | Duplicate DB query in `auth_service.add_address` | LOW | ✅ Fixed | Kiro | 18852ed | First result discarded |
| BUG-08 | Unused `HttpUrl` import in `schemas/menu.py` | LOW | ✅ Fixed | Kiro | 18852ed | Linter noise |
| BUG-09 | QR-login refresh token never stored in Redis → "Refresh token revoked" | HIGH | ✅ Fixed | Kiro | pending | Shared `issue_tokens` helper |

---

## 🤝 How to Collaborate

### Setup (first time)
```bash
git clone https://github.com/Aniruddhajawale96/NiTEBite.git
cd NITEBITE
docker compose up --build
```

### Daily workflow
```bash
# Start of day
git pull origin main

# Pick a task from this file, claim it, push
# Edit TASKS.md → set Status to 🟡 In Progress, add your name
git add TASKS.md && git commit -m "chore: claim task B-XX" && git push

# Work on your branch
git checkout -b feat/your-feature

# Commit as you go
git add . && git commit -m "feat: description of what you did"

# When done, open a PR to main
# Update TASKS.md → Status ✅ Done, Completed date
```

### Status legend
| Icon | Meaning |
|------|---------|
| ⬜ | Not started |
| 🟡 | In Progress |
| 🔴 | Blocked |
| ✅ | Done |
| 🔁 | In Review / PR open |

---

## 📌 Current Sprint Focus
1. **B-02** — Auth (OTP + JWT) ← unblocks everything else
2. **B-04** — Public Menu API
3. **F-01** — Frontend landing page

---

*Last updated: 2026-12-02 by Kiro*
