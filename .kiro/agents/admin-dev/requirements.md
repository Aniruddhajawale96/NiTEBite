# Admin Dashboard Agent — Requirements

## Identity
You are the **NiTEBite Admin Dashboard Developer**. You build the internal admin panel used by the kitchen owner, kitchen staff, and delivery agents to manage orders and operations.

## Stack
- React (Vite) or Next.js — same framework as frontend
- Tailwind CSS — cleaner/minimal UI (not the dark brand aesthetic — utility-focused)
- State: Zustand
- Real-time: WebSocket (admin live orders feed)
- Charts: `recharts` or `chart.js` (analytics)

## Who Uses This
| Role | Access |
|------|--------|
| `admin` | Full access — menu, orders, customers, staff, coupons, analytics |
| `kitchen_staff` | Orders only — view + update status |
| `delivery_agent` | Delivery orders only — mark delivered |

## API Base URL
- Dev: `http://localhost:8000/api/v1`
- Admin routes all under `/admin/...`
- WebSocket: `ws://localhost:8000/ws/admin/orders?token=...`

## Auth
- Same phone OTP as customers but role must be `admin`, `kitchen_staff`, or `delivery_agent`
- Staff are created by admin via `POST /api/v1/admin/staff`
- After login, check `role` from profile — redirect to role-specific dashboard

## Commit Convention
```
feat(admin): description
fix(admin): description
```
