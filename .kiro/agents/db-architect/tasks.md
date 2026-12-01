# DB Architect Agent — Tasks

---

## ✅ DB-01 — Initial Schema
All tables defined in SQLAlchemy models. Tables created via `create_all` on startup.
**Done** — see all files in `apps/backend/app/models/`

---

## 🔲 DB-02 — Initial Alembic Migration
**Depends on:** D-01

**Goal:** Replace `create_all` with a proper Alembic migration.

**Steps:**
1. Ensure all models are imported in `alembic/env.py` (currently done via `from app.models import *`)
2. Run: `docker exec nitebite_api alembic revision --autogenerate -m "initial schema"`
3. Review the generated file in `alembic/versions/` — verify all tables and enums are present
4. Run: `docker exec nitebite_api alembic upgrade head`
5. Update `app/main.py` lifespan — remove `create_all`, add Alembic check instead

**Commit:** `chore(db): initial Alembic migration for full schema`

---

## 🔲 DB-03 — Seed Data Script
**Goal:** Insert sample data for local dev and testing.

**Steps:**
1. Create `apps/backend/seed.py`
2. Insert:
   - 2 categories: "Maggi Bowls" and "Fries"
   - 4 menu items (2 per category)
   - 1 admin user (phone: +919999999999)
   - 1 delivery agent
   - 1 sample coupon: `NITEBITE20` (20% off, min ₹200)
3. Make it idempotent (skip if data exists)
4. Document: `docker exec nitebite_api python seed.py`

**Commit:** `chore(db): seed script with sample menu, users, coupon`

---

## 🔲 DB-04 — Add Indexes for Performance
**Goal:** Add missing indexes on high-traffic query columns.

**Steps:**
1. Review `order_service.py` queries — identify unindexed columns used in WHERE
2. Add indexes:
   - `orders.status` (filtered constantly by admin)
   - `orders.placed_at` (date range revenue queries)
   - `order_items.menu_item_id` (popular items aggregation)
   - `coupons.code` (already unique → auto-indexed)
3. Generate migration

**Commit:** `feat(db): add performance indexes on orders and order_items`

---

## 🔲 DB-05 — Add `order_ratings` Table (Future)
**Goal:** Allow customers to rate their order after delivery.

**Schema:**
```
order_ratings
  id          VARCHAR(36) PK
  order_id    FK → orders (unique — one rating per order)
  user_id     FK → users
  rating      INTEGER (1-5)
  comment     TEXT nullable
  created_at  TIMESTAMPTZ
```

**Steps:**
1. Add `app/models/rating.py`
2. Export from `models/__init__.py`
3. Generate Alembic migration

**Commit:** `feat(db): add order_ratings table`
