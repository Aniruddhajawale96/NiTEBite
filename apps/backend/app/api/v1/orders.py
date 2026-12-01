from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_active_customer
from app.models.user import User
from app.schemas.order import PlaceOrderRequest, OrderResponse, OrderListResponse
from app.services.order_service import OrderService

router = APIRouter()


@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def place_order(
    body: PlaceOrderRequest,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Place a new order from the current cart."""
    return await OrderService.place_order(db, current_user.id, body)


@router.get("/", response_model=list[OrderListResponse])
async def get_my_orders(
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Return all past orders for the current user."""
    return await OrderService.get_user_orders(db, current_user.id)


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: str,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Return full details of a specific order."""
    return await OrderService.get_order(db, order_id, current_user.id)


@router.post("/{order_id}/cancel", response_model=OrderResponse)
async def cancel_order(
    order_id: str,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Cancel an order (only allowed when status is PLACED)."""
    return await OrderService.cancel_order(db, order_id, current_user.id)
