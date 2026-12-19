from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime

from app.models.order import OrderStatus, PaymentStatus, OrderType, PaymentMethod
from app.schemas.menu import MenuItemResponse


class PlaceOrderRequest(BaseModel):
    order_type: OrderType = OrderType.DELIVERY
    payment_method: PaymentMethod = PaymentMethod.COD
    delivery_address_id: Optional[str] = None
    coupon_code: Optional[str] = None
    special_instructions: Optional[str] = None


class OrderRatingCreate(BaseModel):
    rating: int
    comment: Optional[str] = None

    @field_validator("rating")
    @classmethod
    def rating_in_range(cls, v: int) -> int:
        if v < 1 or v > 5:
            raise ValueError("Rating must be between 1 and 5")
        return v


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
    order_type: OrderType
    payment_method: PaymentMethod
    delivery_address_id: Optional[str] = None
    status: OrderStatus
    payment_status: PaymentStatus
    subtotal: float
    discount_amount: float
    delivery_fee: float
    total_amount: float
    special_instructions: Optional[str]
    estimated_delivery_time: Optional[int]
    rating: Optional["AdminOrderRating"] = None
    items: list[OrderItemResponse]
    placed_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
    estimated_delivery_time: Optional[int] = None   # minutes, set when confirming
    payment_status: Optional[PaymentStatus] = None


class AssignDeliveryAgent(BaseModel):
    agent_id: str


class OrderListResponse(BaseModel):
    id: str
    order_number: str
    order_type: OrderType
    payment_method: PaymentMethod
    status: OrderStatus
    total_amount: float
    placed_at: datetime

    model_config = {"from_attributes": True}


class AdminOrderUser(BaseModel):
    id: str
    phone: str
    name: Optional[str] = None

    model_config = {"from_attributes": True}


class AdminOrderAddress(BaseModel):
    id: str
    label: str
    address_line1: str
    address_line2: Optional[str] = None
    city: str
    state: str
    pincode: str
    landmark: Optional[str] = None

    model_config = {"from_attributes": True}


class AdminOrderCoupon(BaseModel):
    id: str
    code: str
    discount_type: str
    discount_value: float

    model_config = {"from_attributes": True}


class AdminOrderRating(BaseModel):
    id: str
    rating: int
    comment: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminOrderListResponse(BaseModel):
    id: str
    order_number: str
    order_type: OrderType
    payment_method: PaymentMethod
    status: OrderStatus
    payment_status: PaymentStatus
    subtotal: float
    discount_amount: float
    delivery_fee: float
    total_amount: float
    estimated_delivery_time: Optional[int] = None
    special_instructions: Optional[str] = None
    assigned_agent_id: Optional[str] = None
    placed_at: datetime
    updated_at: datetime
    user: Optional[AdminOrderUser] = None
    delivery_agent: Optional[AdminOrderUser] = None
    delivery_address: Optional[AdminOrderAddress] = None
    items: list[OrderItemResponse] = []

    model_config = {"from_attributes": True}


class AdminOrderResponse(OrderResponse):
    assigned_agent_id: Optional[str] = None
    confirmed_at: Optional[datetime] = None
    delivered_at: Optional[datetime] = None
    user: Optional[AdminOrderUser] = None
    delivery_agent: Optional[AdminOrderUser] = None
    delivery_address: Optional[AdminOrderAddress] = None
    coupon: Optional[AdminOrderCoupon] = None
    rating: Optional[AdminOrderRating] = None

    model_config = {"from_attributes": True}
