# Frontend Developer Agent — Tasks

> Claim tasks in `TASKS.md` before starting. Backend tasks B-02, B-04 must be done first.

---

## 🔲 F-01 — Project Setup + Landing Page
**Depends on:** nothing

**Steps:**
1. Scaffold React (Vite) or Next.js inside `apps/frontend/`
2. Set up Tailwind CSS
3. Create `src/lib/api.ts` — axios instance with base URL + auth interceptor (auto-refresh on 401)
4. Build landing page matching the Framer design vibe (dark, bold, receipt aesthetic)
5. Add routing setup

**Acceptance criteria:**
- [ ] `npm run dev` starts at `localhost:3000`
- [ ] Landing page renders with brand styling
- [ ] API client configured with interceptors

**Commit:** `feat(frontend): project scaffold, Tailwind, API client, landing page`

---

## 🔲 F-02 — Auth Screen
**Depends on:** B-02

**Steps:**
1. Phone input screen → `POST /auth/send-otp`
2. OTP input screen (6 digits) → `POST /auth/verify-otp`
3. Store `access_token` + `refresh_token` on success
4. Redirect to `/menu` after login
5. Auto-refresh token on 401

**Acceptance criteria:**
- [ ] Phone validation (10 digits)
- [ ] OTP input auto-focuses
- [ ] Invalid OTP shows error message
- [ ] Tokens stored, user redirected

**Commit:** `feat(frontend): phone OTP auth flow with token storage`

---

## 🔲 F-03 — Menu Page
**Depends on:** B-04

**Steps:**
1. `GET /menu/` → render category tabs + item cards
2. Category filter (tabs at top)
3. Veg/non-veg toggle
4. Search bar
5. Item card shows: image, name, price, bestseller/spicy badges, add-to-cart button

**Acceptance criteria:**
- [ ] All categories and items render
- [ ] Category filter works
- [ ] Veg toggle works
- [ ] Search filters items live

**Commit:** `feat(frontend): menu page with category tabs, filters, item cards`

---

## 🔲 F-04 — Cart + Checkout
**Depends on:** B-06, B-07, B-08

**Steps:**
1. Cart drawer/page — list items, quantities, subtotal
2. Quantity update (+ / -)
3. Remove item
4. Coupon code input → apply → show discount
5. Address selector (from saved addresses or add new)
6. Place order button → `POST /orders/`
7. Redirect to order confirmation on success

**Acceptance criteria:**
- [ ] Cart shows correct subtotal
- [ ] Coupon applies discount visually
- [ ] Address selector shows saved addresses
- [ ] Order placed → redirect to `/orders/:id`

**Commit:** `feat(frontend): cart, coupon input, checkout, place order`

---

## 🔲 F-05 — Order Tracking
**Depends on:** B-10

**Steps:**
1. Connect to WS on mount: `ws://localhost:8000/ws/orders/{id}?token=...`
2. Display status progress bar: Placed → Confirmed → Preparing → Out for Delivery → Delivered
3. Update progress bar in real time on `order_status_update` event
4. Show estimated delivery time when set

**Commit:** `feat(frontend): real-time order tracking with WebSocket`

---

## 🔲 F-06 — Profile Page
**Depends on:** B-03

**Steps:**
1. Display name + phone
2. Edit name
3. List saved addresses
4. Add / edit / delete address
5. Set default address

**Commit:** `feat(frontend): profile page with address management`

---

## 🔲 F-07 — QR Login Landing
**Depends on:** B-09

**Steps:**
1. Route `/qr-login?token=...`
2. On load → `GET /qr/validate/{token}`
3. If valid → store JWT, redirect to `/menu`
4. If invalid → show "QR expired" message with link to login

**Commit:** `feat(frontend): QR login landing page`
