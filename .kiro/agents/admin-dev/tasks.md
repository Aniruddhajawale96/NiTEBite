# Admin Dashboard Agent — Tasks

---

## 🔲 A-01 — Admin Login
**Depends on:** B-02

- Phone OTP flow (same as customer)
- After login, check role from `GET /profile/`
- If role is `customer` → show "Access denied"
- Redirect to role-appropriate dashboard

**Commit:** `feat(admin): login with phone OTP, role-gated access`

---

## 🔲 A-02 — Live Orders Board
**Depends on:** B-07, B-10

- Connect to `ws://localhost:8000/ws/admin/orders?token=...`
- Show all active orders as cards (grouped by status)
- New order arrives via WS → card appears with animation
- Each card has action buttons:
  - PLACED → "Confirm" button
  - CONFIRMED → "Start Preparing" button
  - PREPARING → "Dispatch" button
  - OUT_FOR_DELIVERY → "Mark Delivered" button
- Clicking a button calls `PATCH /admin/orders/{id}/status`

**Commit:** `feat(admin): live orders board with WebSocket and status actions`

---

## 🔲 A-03 — Menu Management
**Depends on:** B-05

- List categories + items in a table
- Create / edit / delete category
- Create / edit / delete item (with image URL input)
- Toggle availability switch on each item

**Commit:** `feat(admin): menu management UI — CRUD categories and items`

---

## 🔲 A-04 — Customer Management
**Depends on:** B-02

- Searchable customer list (name or phone)
- Click customer → view profile + order history
- Enable/disable account toggle

**Commit:** `feat(admin): customer list, profile view, account toggle`

---

## 🔲 A-05 — Analytics Dashboard
**Depends on:** B-11

- Summary cards: orders today, revenue today, active orders, total customers
- Revenue line chart (last 7 days)
- Popular items bar chart (top 5)

**Commit:** `feat(admin): analytics dashboard with charts`

---

## 🔲 A-06 — Coupon Management
**Depends on:** B-08

- List all coupons with status (active/expired)
- Create coupon form (code, type %, flat, min order, expiry)
- Edit / disable coupon

**Commit:** `feat(admin): coupon management UI`

---

## 🔲 A-07 — Staff Management
**Depends on:** B-02

- List staff (kitchen, delivery)
- Add staff member (phone, name, role)
- Change role
- Activate/deactivate

**Commit:** `feat(admin): staff management UI`
