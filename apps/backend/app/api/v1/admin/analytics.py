from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from datetime import date

from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.user import User
from app.services.order_service import OrderService

router = APIRouter()


@router.get("/summary")
async def get_summary(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """
    Dashboard summary:
    - Total orders today
    - Revenue today
    - Active orders (placed/confirmed/preparing/out_for_delivery)
    - Total customers
    """
    return await OrderService.get_dashboard_summary(db)


@router.get("/revenue")
async def get_revenue(
    from_date: Optional[date] = Query(None),
    to_date: Optional[date] = Query(None),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Daily revenue breakdown for the given date range."""
    return await OrderService.get_revenue_report(db, from_date=from_date, to_date=to_date)


@router.get("/popular-items")
async def get_popular_items(
    limit: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Top N most ordered menu items."""
    return await OrderService.get_popular_items(db, limit=limit)
