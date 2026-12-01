from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from app.models.order import OrderStatus, PaymentStatus
from app.schemas.menu import MenuItemResponse


class PlaceOrderRequest(BaseModel):
    delivery_address_id: str
    coupon_code: Optional[str] = None
    special_instructions: Optional[str] = None


class OrderItemResponse(BaseModel):
    id: str
    menu_item: MenuItemResponse
    quantity: int
    unit_price: float
    total_price: float
    special_instructions: Optional[str]

    model_config = {"from_attributes": True}


class OrderResponse(BaseModel):
    id: str
    order_number: str
    status: OrderStatus
    payment_status: PaymentStatus
    subtotal: float
    discount_amount: float
    delivery_fee: float
    total_amount: float
    special_instructions: Optional[str]
    estimated_delivery_time: Optional[int]
    items: list[OrderItemResponse]
    placed_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
    estimated_delivery_time: Optional[int] = None   # minutes, set when confirming


class AssignDeliveryAgent(BaseModel):
    agent_id: str


class OrderListResponse(BaseModel):
    id: str
    order_number: str
    status: OrderStatus
    total_amount: float
    item_count: int
    placed_at: datetime

    model_config = {"from_attributes": True}
