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

## 🎨 Frontend — Customer App (`apps/frontend`)

| # | Feature | Status | Owner | Branch | Started | Completed | Notes |
|---|---------|--------|-------|--------|---------|-----------|-------|
| F-01 | Landing page + static pages (Tailwind + TS) | 🟡 In Progress | — | main | 2026-12-04 | — | UI built; Home bestsellers now synced via `useMenu` (`T-16`) |
| F-02 | Auth screen: phone input + OTP entry | ⬜ Todo | — | feat/auth-ui | — | — | Broken into `T-07`..`T-10`, `T-12` |
| F-03 | Menu browsing page (live API sync) | ✅ Done | — | main | 2026-12-04 | 2026-12-17 | Wired to `/api/v1/menu/` + `/menu/config` (`T-13`..`T-16`) |
| F-04 | Cart + Checkout flow (live API sync) | 🟡 In Progress | — | main | 2026-12-04 | — | Local demo UI only; needs `/api/v1/cart/` + `POST /orders/` (`T-01`..`T-05`, `T-17`..`T-20`, `T-25`..`T-29`) |
| F-05 | Order tracking page (live status via WS) | ⬜ Todo | — | feat/order-ui | — | — | Broken into `T-30`..`T-34` |
| F-06 | Profile + Addresses page | ✅ Done | — | main | 2026-12-19 | 2026-12-19 | `Profile.tsx` + `AddressForm.tsx` (`T-21`..`T-24`) |
| F-07 | QR scan landing page (/qr-login) | ⬜ Todo | — | feat/qr-ui | — | — | Broken into `T-11` |

---

## 🛠 Admin Dashboard (`apps/admin`)

| # | Feature | Status | Owner | Branch | Started | Completed | Notes |
|---|---------|--------|-------|--------|---------|-----------|-------|
| A-01 | Admin login (phone OTP, role check) | ✅ Done | — | main | 2026-12-11 | 2026-12-11 | `LoginPage.tsx` + `AuthContext.tsx` (`3d1e0e2`) |
| A-02 | Live orders board (WebSocket) | ✅ Done | — | main | 2026-12-11 | 2026-12-11 | `OrdersPage.tsx` + `/ws/admin/orders` |
| A-03 | Menu management UI + image library | ✅ Done | — | main | 2026-12-11 | 2026-12-11 | `MenuPage.tsx` + `ImagesPage.tsx` |
| A-04 | Customer management page | ✅ Done | — | main | 2026-12-11 | 2026-12-11 | `CustomersPage.tsx` |
| A-05 | Analytics dashboard | ✅ Done | — | main | 2026-12-11 | 2026-12-11 | `AnalyticsPage.tsx` |
| A-06 | Coupon management | ✅ Done | — | main | 2026-12-11 | 2026-12-11 | `CouponsPage.tsx` |
| A-07 | Staff management | ✅ Done | — | main | 2026-12-11 | 2026-12-11 | `StaffPage.tsx` |

---

## 🔧 DevOps / Infra

| # | Task | Status | Owner | Branch | Started | Completed | Notes |
|---|------|--------|-------|--------|---------|-----------|-------|
| D-01 | Docker Compose local dev setup | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Ports 8000, 5433, 6380, 3000, 3001 |
| D-02 | Alembic migrations setup | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | env.py async-aware |
| D-03 | Production Dockerfile (multi-stage, non-root) | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | Dockerfile (prod) |
| D-04 | CI/CD pipeline (GitHub Actions) | ⬜ Todo | — | feat/ci | — | — | lint + test on PR |
| D-05 | Nginx reverse proxy config | ⬜ Todo | — | feat/nginx | — | — | For production deploy (`T-37`) |
| D-06 | Environment secrets management (.env → prod vault) | ⬜ Todo | — | feat/secrets | — | — | — |

---

## 🗄 Database

| # | Task | Status | Owner | Branch | Started | Completed | Notes |
|---|------|--------|-------|--------|---------|-----------|-------|
| DB-01 | Initial schema (models) | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | 8 tables |
| DB-02 | Initial Alembic migration | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | be2e648424ef |
| DB-03 | Seed data script | ✅ Done | Kiro | main | 2026-12-02 | 2026-12-02 | seed.py idempotent (`T-06` aligns images) |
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

## 🔍 Audit: Why Admin Panel and Customer Panel Are Disconnected

Both apps already proxy `/api`, `/ws`, and `/uploads` to the same FastAPI backend (`apps/backend/app/main.py`):
- **Admin (`apps/admin`, port `3001`)** is **fully wired** to `/api/v1/admin/*` and `/ws/admin/orders`.
- **Customer (`apps/frontend`, port `3000`)** makes **zero API calls** (except a webhook in `EventEnquiry.tsx`). Everything in the customer app is static or `localStorage`-only.

| Domain | Backend (`apps/backend`) | Admin Portal (`apps/admin`) | Customer App (`apps/frontend`) | Status |
|---|---|---|---|---|
| **Menu & Images** | `/api/v1/menu/` + `/uploads` | CRUD + upload via `/api/v1/admin/menu/*` | Hardcoded `CATEGORIES` in `src/data/menu.ts` | **DISCONNECTED** |
| **Auth & QR** | `/api/v1/auth/*`, `/api/v1/qr/*`, `/api/v1/dev/otp/{phone}` | OTP login + auto-refresh (`src/lib/api.ts`) | No `/login`, no JWT storage, no `/qr-login` | **DISCONNECTED** |
| **Cart** | `/api/v1/cart/*` (`menu_item_id` UUID) | N/A | `CartContext.tsx` uses `localStorage` keyed by `slug` | **DISCONNECTED** |
| **Addresses & Profile** | `/api/v1/profile/*` (`AddressCreate`, `ProfileResponse`) | Views customer & `delivery_address` | No `/profile`; Checkout uses raw unpersisted inputs | **DISCONNECTED** |
| **Coupons** | Admin CRUD + validated inside `OrderService.place_order` | Full CRUD (`CouponsPage.tsx`) | No coupon UI; no public preview/validate endpoint | **DISCONNECTED** |
| **Checkout & Orders** | `POST /api/v1/orders/` emits `new_order` on `/ws/admin/orders` | Listens on `/ws/admin/orders` (`OrdersPage.tsx`) | `Checkout.tsx` calls `clear(); setPlaced(true)` locally | **DISCONNECTED** |
| **Live Order Tracking** | `update_status` emits `order_status_update` to `/ws/orders/{id}` | Updates status (`OrdersPage.tsx`) | No `/orders` or `/orders/:id` route, no customer WS | **DISCONNECTED** |
| **Order Ratings** | `order_ratings` table (`DB-05`), `AdminOrderRating` schema | Drawer supports rating display | No `POST /api/v1/orders/{id}/rating` endpoint or UI | **MISSING** |

### Concrete Schema & Logic Mismatches Found
1. **Menu mismatch:** `seed.py` seeds `Maggi Bowls` / `Fries` / `Drinks` (`image_url=None`), while `apps/frontend/src/data/menu.ts` hardcodes different items/prices and `Menu.tsx` filters on hardcoded `group: 'maggi' | 'fries'`.
2. **Delivery fee mismatch:** `Cart.tsx` & `Checkout.tsx` hardcode `DELIVERY_FEE = 49`; `OrderService.place_order` hardcodes `delivery_fee = 0.0`.
3. **Pickup & payment method mismatch:** `Checkout.tsx` has `delivery | pickup` and `upi | card | cod`, while `PlaceOrderRequest` only accepts `{ delivery_address_id: str, coupon_code?, special_instructions? }` and `Order.delivery_address_id` is `nullable=False`.
4. **Missing public endpoints:** No `POST /api/v1/orders/validate-coupon`, no `POST /api/v1/orders/{order_id}/rating`, no `GET /api/v1/menu/config` (delivery fee).

---

## ⚡ Micro-Task Execution Plan (`T-01` .. `T-38`)

> **Execution Rule for Fast / Low-Thinking Models:** Execute **one task ID at a time** in order. Only edit the listed file(s) and run the listed verification check.

### Phase 1 — Backend Alignment & Missing Customer Endpoints

- [x] **`T-01` Unify delivery fee config** (`apps/backend/app/core/config.py`, `apps/backend/app/services/order_service.py`): Add `DEFAULT_DELIVERY_FEE: float = 49.0` to `Settings`; use it in `OrderService.place_order` (set `0.0` when `order_type == "pickup"`). Verify: `python -c "from app.core.config import settings; print(settings.DEFAULT_DELIVERY_FEE)"`.
- [x] **`T-02` Add `order_type` & `payment_method` to orders** (`apps/backend/app/models/order.py`, `apps/backend/app/schemas/order.py`, `apps/backend/app/services/order_service.py`, new Alembic migration): Add `OrderType` (`delivery`/`pickup`) + `PaymentMethod` (`upi`/`card`/`cod`), make `Order.delivery_address_id` nullable for pickup, update `PlaceOrderRequest`, enforce `delivery_address_id` when `order_type == "delivery"`, run `alembic revision --autogenerate` & `alembic upgrade head`.
- [x] **`T-03` Add coupon preview endpoint** (`apps/backend/app/schemas/coupon.py`, `apps/backend/app/services/order_service.py`, `apps/backend/app/api/v1/orders.py`): Extract `OrderService.calculate_coupon_discount(db, user_id, coupon_code, subtotal)` (no `used_count` increment on preview) and expose `POST /api/v1/orders/validate-coupon`. Verify in `/docs`.
- [x] **`T-04` Add customer order rating endpoint** (`apps/backend/app/schemas/order.py`, `apps/backend/app/services/order_service.py`, `apps/backend/app/api/v1/orders.py`): Add `OrderRatingCreate(rating: int, comment: Optional[str] = None)` (`1..5`), add `rating: Optional[AdminOrderRating] = None` to `OrderResponse`, add `OrderService.rate_order` (require `DELIVERED`, `409` on duplicate), expose `POST /api/v1/orders/{order_id}/rating`.
- [x] **`T-05` Add store-config endpoint** (`apps/backend/app/api/v1/menu.py`): Add `GET /api/v1/menu/config` returning `{"delivery_fee": settings.DEFAULT_DELIVERY_FEE, "currency": "INR"}`. Verify via `curl`.
- [x] **`T-06` Align `seed.py` images & flags** (`apps/backend/seed.py`): Populate `image_url` on seeded items using `/assets/reference/...` assets and update existing `None` `image_url` rows idempotently. Verify: `python seed.py`.

### Phase 2 — Customer API Client & Auth (`F-02`, `F-07`)

- [x] **`T-07` Create customer API types** (`apps/frontend/src/types/api.ts`): Define TS interfaces matching backend `auth`, `menu`, `cart`, `profile`, `coupon`, `order`, and `OrderWsEvent`. Verify: `npm run typecheck`.
- [x] **`T-08` Create customer API client** (`apps/frontend/src/lib/api.ts`): Mirror `apps/admin/src/lib/api.ts` using `nitebite_customer_access_token` / `nitebite_customer_refresh_token`, auto-refresh on `401`, `authApi`, `qrApi`, `menuApi`, `cartApi`, `profileApi`, `ordersApi`, and `getOrderWsUrl(orderId)`. Verify: `npm run typecheck`.
- [x] **`T-09` Create customer `AuthContext`** (`apps/frontend/src/context/AuthContext.tsx`, `apps/frontend/src/main.tsx`): Manage `user`, `loading`, `sendOtp`, `verifyOtp`, `loginWithTokens`, `logout`, `refreshUser`; wrap `<App />` in `AuthProvider`. Verify: `npm run typecheck`.
- [x] **`T-10` Create `/login` page** (`apps/frontend/src/pages/Login.tsx`, `apps/frontend/src/main.tsx`): 2-step Phone + 6-digit OTP UI, dev-mode auto-fill via `authApi.devPeekOtp(phone)`, redirect to `?redirect=` or `/menu`, register `/login` route.
- [x] **`T-11` Create `/qr-login` page (`F-07`)** (`apps/frontend/src/pages/QrLogin.tsx`, `apps/frontend/src/main.tsx`): Read `?token=`, call `qrApi.validate(token)`, store tokens via `loginWithTokens`, redirect to `/menu` (or show expired card with link to `/login`).
- [x] **`T-12` Wire Header auth links** (`apps/frontend/src/components/Header.tsx`): Show `SIGN IN` (`/login`) when logged out, or `ORDERS` (`/orders`) + `PROFILE` (`/profile`) when logged in (desktop + mobile drawer).

### Phase 3 — Live Menu Sync (`Admin → Customer`) (`F-03`)

- [x] **`T-13` Create `useMenu` hook** (`apps/frontend/src/hooks/useMenu.ts`): Fetch `menuApi.getFullMenu()` and `menuApi.getConfig()`, return `{ categories, loading, error, deliveryFee, reload }`.
- [x] **`T-14` Pass DB `menu_item_id` in cart controls** (`apps/frontend/src/components/ui/ReactiveCartUI.tsx`, `apps/frontend/src/components/ui/ReferenceComponents.tsx`): Add `id?: string` and `is_veg?: boolean` to `CartableItem`; pass `menuItemId: item.id` when adding to cart.
- [x] **`T-15` Wire `Menu.tsx` to `/api/v1/menu/`** (`apps/frontend/src/pages/Menu.tsx`): Replace static `CATEGORIES` with `useMenu()`, generate category tabs dynamically, change quick filters to `ALL`, `BESTSELLERS`, `SPICY`, `VEG ONLY`, `NON-VEG`, resolve `/menu/:slug`, and pass `item.id` UUID.
- [x] **`T-16` Wire `Home.tsx` bestsellers to `/api/v1/menu/`** (`apps/frontend/src/pages/Home.tsx`): Load `is_bestseller` items from `useMenu()` (fallback to static `BESTSELLERS` only if API fails) so Home cart adds carry real `menu_item_id`.

### Phase 4 — Cart Sync (`Local ↔ /api/v1/cart/`) (`F-04` part 1)

- [x] **`T-17` Extend `CartItem` type** (`apps/frontend/src/context/CartContext.tsx`): Add `menuItemId?: string`, `cartItemId?: string`, `specialInstructions?: string | null` while keeping guest `localStorage`.
- [x] **`T-18` Sync `CartContext` with backend** (`apps/frontend/src/context/CartContext.tsx`): When `user` logs in, merge guest items (`menuItemId`) via `cartApi.add` and load `cartApi.get()`; when logged in, mutate via `cartApi.add`/`update`/`remove`/`clear`.
- [x] **`T-19` Dynamic delivery fee in `Cart.tsx`** (`apps/frontend/src/pages/Cart.tsx`): Replace `const delivery = 49` with `deliveryFee` from `menuApi.getConfig()`.
- [x] **`T-20` Coupon preview & carry-over in `Cart.tsx`** (`apps/frontend/src/pages/Cart.tsx`, `apps/frontend/src/context/CartContext.tsx`): Persist optional `couponCode` in `sessionStorage` / context and preview discount via `ordersApi.validateCoupon` when logged in.

### Phase 5 — Customer Profile & Saved Addresses (`F-06`)

- [x] **`T-21` Create `/profile` page shell** (`apps/frontend/src/pages/Profile.tsx`, `apps/frontend/src/main.tsx`): Auth gate, display phone, edit name (`PUT /api/v1/profile/`), logout button, register `/profile` route.
- [x] **`T-22` Create `AddressForm` component** (`apps/frontend/src/components/AddressForm.tsx`): Form matching `AddressCreate` (`label`, `address_line1`, `address_line2`, `city`, `state`, `pincode`, `landmark`, `is_default`).
- [x] **`T-23` Add Saved Addresses CRUD to `Profile.tsx`** (`apps/frontend/src/pages/Profile.tsx`): List (`GET /profile/addresses`), create (`POST`), edit/set default (`PUT`), delete (`DELETE`).
- [x] **`T-24` Add Customer QR Code card** (`apps/frontend/src/pages/Profile.tsx`): Fetch `/api/v1/qr/generate` with Bearer token as Blob and display PNG.

### Phase 6 — Real Checkout Wiring (`F-04` part 2)

- [ ] **`T-25` Gate `/checkout` behind login** (`apps/frontend/src/pages/Checkout.tsx`): Redirect/prompt unauthenticated users to `/login?redirect=/checkout`; prefill name & phone from `user`.
- [ ] **`T-26` Saved Address Picker in `Checkout.tsx`** (`apps/frontend/src/pages/Checkout.tsx`): Load `profileApi.listAddresses()`, select `is_default`, render selectable cards + inline `<AddressForm />`; skip address when `type === 'pickup'`.
- [ ] **`T-27` Coupon apply/remove in `Checkout.tsx`** (`apps/frontend/src/pages/Checkout.tsx`): Input + `APPLY` calling `ordersApi.validateCoupon(code, subtotal)`, show `-₹discount` line item and error feedback.
- [ ] **`T-28` Special instructions & live delivery fee in `Checkout.tsx`** (`apps/frontend/src/pages/Checkout.tsx`): Use `deliveryFee` from config (`0` for pickup) and add optional `specialInstructions` field.
- [ ] **`T-29` Wire `PLACE ORDER →` to `POST /api/v1/orders/`** (`apps/frontend/src/pages/Checkout.tsx`): Remove demo disclaimer, submit `ordersApi.place(...)`, clear/sync cart, navigate to `/orders/${order.id}`, show inline API errors on failure.

### Phase 7 — Order History & Live WebSocket Tracking (`F-05`)

- [ ] **`T-30` Add `/orders` & `/orders/:id` routes + SPA `navigate`** (`apps/frontend/src/main.tsx`): Route `/orders` and `/orders/:id`, export `navigate(to: string)`.
- [ ] **`T-31` Build Orders List page (`/orders`)** (`apps/frontend/src/pages/Orders.tsx`): Fetch `ordersApi.list()`, show `order_number`, status badge, date, total, and link to `/orders/${id}`.
- [ ] **`T-32` Build Order Detail & Stepper (`/orders/:id`)** (`apps/frontend/src/pages/OrderDetail.tsx`): Fetch `ordersApi.detail(id)`, render 5-step progress (`placed` → `confirmed` → `preparing` → `out_for_delivery` → `delivered` or `cancelled`), ETA badge, breakdown, and `Cancel Order` (`placed` only).
- [ ] **`T-33` Connect Customer WebSocket (`/ws/orders/{id}`)** (`apps/frontend/src/pages/OrderDetail.tsx`): Connect via `getOrderWsUrl(id)`, 25s `'ping'`, 3s reconnect, update status & ETA live on `order_status_update`.
- [ ] **`T-34` Add Order Rating form on `OrderDetail.tsx`** (`apps/frontend/src/pages/OrderDetail.tsx`): When `status === 'delivered'` and `!order.rating`, render 1–5 star rating + comment calling `ordersApi.rate(...)`.

### Phase 8 — Verification & Production Proxy

- [ ] **`T-35` Build both frontends**: Run `npm run build` in `apps/frontend` and `apps/admin` (`tsc --noEmit && vite build`).
- [ ] **`T-36` Backend migrations & tests**: Run `alembic upgrade head`, `python seed.py`, and `pytest` in `apps/backend`.
- [ ] **`T-37` Add Nginx reverse proxy config (`D-05`)** (`infra/nginx/nginx.conf`): Proxy `/api`, `/ws`, `/uploads` → `api:8000` and serve `frontend` + `admin` builds.
- [ ] **`T-38` End-to-End Admin ↔ Customer Smoke Test**: Admin toggles item & creates coupon → Customer sees item, logs in, places order with coupon → Admin gets WS toast & advances status → Customer sees live WS progress & submits rating. Update `TASKS.md` statuses to `✅ Done`.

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
git add TASKS.md && git commit -m "chore: claim task T-XX" && git push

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

*Last updated: 2026-12-17*
