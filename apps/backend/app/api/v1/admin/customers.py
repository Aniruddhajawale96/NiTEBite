from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.user import User
from app.schemas.profile import ProfileResponse
from app.schemas.order import OrderListResponse
from app.services.auth_service import AuthService
from app.services.order_service import OrderService

router = APIRouter()


@router.get("/", response_model=list[ProfileResponse])
async def list_customers(
    search: Optional[str] = Query(None, description="Search by name or phone"),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """List all customer accounts."""
    return await AuthService.list_customers(db, search=search)


@router.get("/{customer_id}", response_model=ProfileResponse)
async def get_customer(
    customer_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Get a specific customer's profile."""
    return await AuthService.get_user_by_id(db, customer_id)


@router.get("/{customer_id}/orders", response_model=list[OrderListResponse])
async def get_customer_orders(
    customer_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Get all orders for a specific customer."""
    return await OrderService.get_user_orders(db, customer_id)


@router.patch("/{customer_id}/toggle-active", response_model=ProfileResponse)
async def toggle_customer_active(
    customer_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Activate or deactivate a customer account."""
    return await AuthService.toggle_user_active(db, customer_id)
