from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from app.core.database import get_db
from app.core.dependencies import require_staff, require_delivery
from app.models.user import User
from app.models.order import OrderStatus
from app.schemas.order import (
    AdminOrderResponse,
    AdminOrderListResponse,
    OrderStatusUpdate,
    AssignDeliveryAgent,
)
from app.services.order_service import OrderService

router = APIRouter()


@router.get("/", response_model=list[AdminOrderListResponse])
async def list_all_orders(
    status: Optional[OrderStatus] = Query(None),
    search: Optional[str] = Query(None, description="Search by order number, customer name, or phone"),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_staff),
):
    """List all orders with customer, address, agent, and item summary. Optionally filter by status or search."""
    return await OrderService.get_all_orders(db, status=status, search=search)


@router.get("/{order_id}", response_model=AdminOrderResponse)
async def get_order_detail(
    order_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_staff),
):
    """Get full details of any order including customer, address, coupon, agent, and line items."""
    return await OrderService.get_order(db, order_id)


@router.patch("/{order_id}/status", response_model=AdminOrderResponse)
async def update_order_status(
    order_id: str,
    body: OrderStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_staff),
):
    """Update order status (Confirmed → Preparing → Out for Delivery → Delivered) and optional payment status."""
    return await OrderService.update_status(db, order_id, body, updated_by=current_user.id)


@router.patch("/{order_id}/assign-agent", response_model=AdminOrderResponse)
async def assign_delivery_agent(
    order_id: str,
    body: AssignDeliveryAgent,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_staff),
):
    """Assign a delivery agent to an order."""
    return await OrderService.assign_agent(db, order_id, body.agent_id)
