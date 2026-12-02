# DB Architect Agent — Tasks

---

## ✅ DB-01 — Initial Schema
All tables defined in SQLAlchemy models. Tables created via `create_all` on startup.
**Done** — see all files in `apps/backend/app/models/`

---

## ✅ DB-02 — Initial Alembic Migration
**Done** — commit `ae79300`. Migration `be2e648424ef`, `create_all` removed from lifespan.

## ✅ DB-03 — Seed Data Script
**Done** — seed.py from B-04, re-verified on migrated schema.

## ✅ DB-04 — Add Indexes for Performance
**Done** — commit `644df14`. Migration `56163805089b`:
ix_orders_status, ix_orders_placed_at, ix_orders_coupon_id,
ix_orders_user_coupon (composite), ix_order_items_menu_item_id.
All verified with EXPLAIN.

## ✅ DB-05 — Add `order_ratings` Table
**Done** — commit `f0a70c2`. Migration `b9928685298e`:
one-rating-per-order via unique constraint, FKs, user index.
