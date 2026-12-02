from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.core.database import engine, Base

# Route imports
from app.api.v1 import auth, menu, cart, orders, profile, qr
from app.api.v1.admin import orders as admin_orders, menu as admin_menu
from app.api.v1.admin import customers as admin_customers
from app.api.v1.admin import analytics as admin_analytics
from app.api.v1.admin import staff as admin_staff
from app.websocket.handlers import router as ws_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create all tables (use Alembic in production)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown
    await engine.dispose()


limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url="/docs" if settings.APP_ENV != "production" else None,
    redoc_url="/redoc" if settings.APP_ENV != "production" else None,
    lifespan=lifespan,
)

# Rate limiting
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_BASE_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Customer routes ───────────────────────────────────────────────────────────
app.include_router(auth.router,    prefix="/api/v1/auth",    tags=["Auth"])
app.include_router(menu.router,    prefix="/api/v1/menu",    tags=["Menu"])
app.include_router(cart.router,    prefix="/api/v1/cart",    tags=["Cart"])
app.include_router(orders.router,  prefix="/api/v1/orders",  tags=["Orders"])
app.include_router(profile.router, prefix="/api/v1/profile", tags=["Profile"])
app.include_router(qr.router,      prefix="/api/v1/qr",      tags=["QR"])

# ─── Admin routes ──────────────────────────────────────────────────────────────
app.include_router(admin_orders.router,    prefix="/api/v1/admin/orders",    tags=["Admin - Orders"])
app.include_router(admin_menu.router,      prefix="/api/v1/admin/menu",      tags=["Admin - Menu"])
app.include_router(admin_customers.router, prefix="/api/v1/admin/customers", tags=["Admin - Customers"])
app.include_router(admin_analytics.router, prefix="/api/v1/admin/analytics", tags=["Admin - Analytics"])
app.include_router(admin_staff.router,     prefix="/api/v1/admin/staff",     tags=["Admin - Staff"])

# ─── WebSocket ─────────────────────────────────────────────────────────────────
app.include_router(ws_router, prefix="/ws", tags=["WebSocket"])


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}


# ─── Dev-only routes (never in production) ────────────────────────────────────
if settings.APP_ENV == "development":
    from app.api.v1 import dev
    app.include_router(dev.router, prefix="/api/v1/dev", tags=["Dev Only 🛑"])
