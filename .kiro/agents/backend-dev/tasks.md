# Backend Developer Agent — Tasks

> Pick tasks in order. Each task must be tested and committed before moving to the next.
> Reference `TASKS.md` at the repo root to claim ownership.

---

## ✅ Completed

### B-01 — Environment Setup
- Docker stack boots (api, db, redis, celery)
- `/health` returns `{"status": "ok"}`
- All DB tables created on startup
- **Commit:** `18852ed`

---

## 🔲 Active Tasks

### B-02 — Auth Feature
**Claim in TASKS.md before starting.**

**Goal:** Phone OTP → JWT access + refresh token flow working end to end.

**Steps:**
1. Add a dev-only `/api/v1/dev/otp/{phone}` endpoint that reads OTP from Redis (only when `APP_ENV=development`) so the flow can be tested without real SMS
2. Test `POST /api/v1/auth/send-otp` with a phone number
3. Retrieve OTP from Redis or the dev endpoint
4. Test `POST /api/v1/auth/verify-otp` → should return `access_token` + `refresh_token`
5. Test `POST /api/v1/auth/refresh` with the refresh token → should return new tokens
6. Verify invalid OTP returns 400, expired OTP returns 400, bad refresh token returns 401

**Files to touch:**
- `app/api/v1/auth.py` (add dev OTP peek endpoint)
- `app/main.py` (register dev router conditionally)

**Acceptance criteria:**
- [ ] `send-otp` returns 200 with phone echo
- [ ] `verify-otp` with correct OTP returns JWT tokens
- [ ] `verify-otp` with wrong OTP returns 400
- [ ] `refresh` with valid token returns new access token
- [ ] `refresh` with tampered token returns 401
- [ ] New user is created in DB on first verify

**Commit message:**
```
feat(auth): phone OTP flow — send, verify, refresh JWT tokens
```

---

### B-03 — Profile Feature
**Depends on:** B-02

**Steps:**
1. Use JWT from B-02 to call `GET /api/v1/profile/`
2. Test `PUT /api/v1/profile/` to update name
3. Test `POST /api/v1/profile/addresses` to add address
4. Test `PUT /api/v1/profile/addresses/{id}`
5. Test `DELETE /api/v1/profile/addresses/{id}`
6. Verify default address logic (only one default at a time)

**Acceptance criteria:**
- [ ] Profile returns correct user fields
- [ ] Name update persists
- [ ] Address CRUD works
- [ ] Setting a new default clears the old default
- [ ] 401 without token

**Commit message:**
```
feat(profile): get/update profile, address CRUD with default logic
```

---

### B-04 — Public Menu Feature
**Depends on:** B-05 (need items to exist first) OR seed data

**Steps:**
1. Create a DB seed script `apps/backend/seed.py` that inserts sample categories + items
2. Run seed inside container: `docker exec nitebite_api python seed.py`
3. Test `GET /api/v1/menu/` — full menu with categories + items
4. Test `GET /api/v1/menu/items?category_id=...`
5. Test `GET /api/v1/menu/items?is_veg=true`
6. Test `GET /api/v1/menu/items?search=maggi`
7. Test `GET /api/v1/menu/items/{id}` for a single item

**Acceptance criteria:**
- [ ] Full menu returns categories with their items
- [ ] Unavailable items are filtered out
- [ ] Category filter works
- [ ] Veg filter works
- [ ] Search filter works (case-insensitive)
- [ ] 404 on unknown item ID

**Commit message:**
```
feat(menu): public menu browsing with category/veg/search filters + seed data
```

---

### B-05 — Admin Menu Management
**Depends on:** B-02

**Steps:**
1. Create an admin user in DB (use `POST /api/v1/admin/staff` or seed)
2. Get admin JWT via OTP flow
3. Test category CRUD: create, update, delete
4. Test item CRUD: create, update, delete
5. Test `PATCH /api/v1/admin/menu/items/{id}/toggle` — availability flip

**Acceptance criteria:**
- [ ] Non-admin token returns 403
- [ ] Category + item CRUD works
- [ ] Toggle switches `is_available`
- [ ] Deleted item no longer appears in public menu

**Commit message:**
```
feat(admin-menu): category and menu item CRUD, availability toggle
```

---

### B-06 — Cart Feature
**Depends on:** B-02, B-04

**Steps:**
1. Add item to cart → verify quantity, item_total, subtotal
2. Add same item again → verify quantity incremented
3. Update quantity
4. Remove one item
5. Clear entire cart

**Acceptance criteria:**
- [ ] Cart returns correct subtotal
- [ ] Duplicate add increments quantity
- [ ] Update changes quantity
- [ ] Remove deletes item
- [ ] Clear empties cart
- [ ] Unavailable item → 404

**Commit message:**
```
feat(cart): add/update/remove/clear cart with running subtotal
```

---

### B-07 — Orders Feature
**Depends on:** B-02, B-03, B-06

**Steps:**
1. Place order from cart with delivery address
2. Verify cart is cleared after order
3. `GET /api/v1/orders/{id}` — verify full order detail
4. Cancel order (while PLACED)
5. Admin: update status PLACED → CONFIRMED → PREPARING → OUT_FOR_DELIVERY → DELIVERED
6. Try to cancel after CONFIRMED → verify 400

**Acceptance criteria:**
- [ ] Order placed, cart cleared
- [ ] Order number format `NB-XXXXXX`
- [ ] All status transitions work
- [ ] Cancel only works from PLACED
- [ ] Admin status update notifies via WebSocket (verify log)

**Commit message:**
```
feat(orders): place order, status lifecycle, cancel, admin updates
```

---

### B-08 — Coupons Feature
**Depends on:** B-02, B-07

**Steps:**
1. Admin creates a % coupon (e.g. 20% off, min order ₹200)
2. Admin creates a flat coupon (e.g. ₹50 off)
3. Customer applies valid coupon at checkout
4. Verify discount calculation
5. Apply expired coupon → 400
6. Apply coupon below min order → 400
7. Apply same coupon twice (per_user_limit=1) → 400

**Commit message:**
```
feat(coupons): create coupons, apply at checkout, validate limits
```

---

### B-09 — QR Feature
**Depends on:** B-02

**Steps:**
1. `GET /api/v1/qr/generate` with valid JWT → verify PNG response
2. Decode QR image (or parse token from URL) → `GET /api/v1/qr/validate/{token}`
3. Verify validate returns new JWT tokens
4. Regenerate QR → old token invalid

**Commit message:**
```
feat(qr): generate customer QR code, validate QR token for login
```

---

### B-10 — WebSocket Feature
**Depends on:** B-02, B-07

**Steps:**
1. Connect customer WS: `ws://localhost:8000/ws/orders/{id}?token=...`
2. Connect admin WS: `ws://localhost:8000/ws/admin/orders?token=...`
3. Place an order → verify admin WS receives `new_order` event
4. Admin updates status → verify customer WS receives `order_status_update`
5. Test invalid token → connection closed with 1008

**Commit message:**
```
feat(websocket): real-time order events for customers and admin
```

---

### B-11 — Analytics Feature
**Depends on:** B-07

**Steps:**
1. `GET /api/v1/admin/analytics/summary` — verify counts + revenue
2. `GET /api/v1/admin/analytics/revenue?from_date=...&to_date=...`
3. `GET /api/v1/admin/analytics/popular-items?limit=5`

**Commit message:**
```
feat(analytics): dashboard summary, revenue report, popular items
```

---

## 📋 Notes
- Always test with `curl` or Swagger UI at `http://localhost:8000/docs`
- After each B-xx task, update `TASKS.md` status and push
- If you find a bug in someone else's code, add it to the Bug Tracker in `TASKS.md`
