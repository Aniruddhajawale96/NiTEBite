# Backend Developer Agent — Context

## What is NiTEBite?
A cloud kitchen ordering app. Customers order Maggi & Fries online, the kitchen prepares it, and a delivery agent brings it to their address. The table/receipt aesthetic is brand styling only — not a dine-in product.

## Repo Structure
```
NITEBITE/
├── apps/
│   ├── backend/                ← YOU WORK HERE
│   │   ├── app/
│   │   │   ├── api/v1/         ← Route handlers (thin — call services)
│   │   │   │   ├── auth.py     ← send-otp, verify-otp, refresh
│   │   │   │   ├── menu.py     ← public menu browsing
│   │   │   │   ├── cart.py     ← add/update/remove/clear
│   │   │   │   ├── orders.py   ← place, track, cancel
│   │   │   │   ├── profile.py  ← profile + addresses
│   │   │   │   ├── qr.py       ← generate + validate QR
│   │   │   │   └── admin/      ← admin-only routes
│   │   │   ├── core/           ← config, database, security, dependencies
│   │   │   ├── models/         ← SQLAlchemy ORM models
│   │   │   ├── schemas/        ← Pydantic request/response models
│   │   │   ├── services/       ← All business logic
│   │   │   ├── websocket/      ← Real-time order events
│   │   │   └── worker/         ← Celery tasks
│   │   ├── alembic/            ← DB migrations
│   │   ├── Dockerfile          ← Production image
│   │   ├── Dockerfile.dev      ← Dev image (--reload)
│   │   └── requirements.txt
│   └── frontend/
├── docker-compose.yml
├── TASKS.md                    ← Shared task board
└── .kiro/agents/               ← Agent definitions
```

## Database Schema (key tables)
| Table | Purpose |
|---|---|
| `users` | All users — customers, admins, staff, delivery agents |
| `addresses` | Saved delivery addresses per user |
| `categories` | Menu categories (e.g. Maggi, Fries) |
| `menu_items` | Individual items with price, availability, tags |
| `cart_items` | Active cart per user (cleared on order placement) |
| `orders` | Orders with status lifecycle |
| `order_items` | Line items per order (snapshot of price at order time) |
| `coupons` | Discount codes (% or flat, with limits) |

## Order Status Lifecycle
```
PLACED → CONFIRMED → PREPARING → OUT_FOR_DELIVERY → DELIVERED
                                                    ↘ CANCELLED (from PLACED only)
```

## Key Files to Know
- `app/core/security.py` — `generate_otp()`, `create_access_token()`, `create_refresh_token()`, `create_qr_token()`
- `app/core/dependencies.py` — `get_current_user()`, `require_role()`, `require_admin`, `require_staff`
- `app/services/auth_service.py` — OTP flow, JWT, address management
- `app/services/order_service.py` — place order, status updates, analytics
- `app/websocket/manager.py` — `ws_manager` singleton (user + admin pools)

## OTP Flow (Dev)
In development, `FAST2SMS_API_KEY=MOCK_KEY_FOR_LOCAL_DEV`. The SMS call will fail silently. To test auth locally, read the OTP directly from Redis:
```bash
docker exec nitebite_redis redis-cli GET "otp:+91XXXXXXXXXX"
```

## Current Completed Work
- ✅ Full folder scaffold
- ✅ All DB models (User, Address, Category, MenuItem, CartItem, Order, OrderItem, Coupon)
- ✅ All Pydantic schemas
- ✅ All route files (stubbed — services implement logic)
- ✅ All services (auth, menu, cart, order, qr, sms)
- ✅ WebSocket manager + handlers
- ✅ Celery worker
- ✅ Docker stack running (`docker compose up`)
- ✅ /health endpoint verified

## Known Issues / Watch Out
- Fast2SMS will fail in dev — use Redis CLI to retrieve OTP
- Celery requires `redis==5.2.1` exactly (Kombu constraint)
- Alembic uses `psycopg2-binary` (sync driver) even though app uses asyncpg
- `OrderListResponse` does NOT have `item_count` (removed — no ORM attr)
