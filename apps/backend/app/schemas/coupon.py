from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime

from app.models.coupon import DiscountType


class CouponCreate(BaseModel):
    code: str
    description: Optional[str] = None
    discount_type: DiscountType
    discount_value: float
    min_order_amount: float = 0
    max_discount_amount: Optional[float] = None
    usage_limit: Optional[int] = None
    per_user_limit: int = 1
    valid_from: datetime
    valid_until: datetime

    @field_validator("code")
    @classmethod
    def code_uppercase(cls, v: str) -> str:
        return v.strip().upper()

    @field_validator("discount_value")
    @classmethod
    def discount_must_be_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("Discount value must be greater than 0")
        return v


class CouponUpdate(BaseModel):
    description: Optional[str] = None
    discount_value: Optional[float] = None
    min_order_amount: Optional[float] = None
    max_discount_amount: Optional[float] = None
    usage_limit: Optional[int] = None
    per_user_limit: Optional[int] = None
    is_active: Optional[bool] = None
    valid_from: Optional[datetime] = None
    valid_until: Optional[datetime] = None


class CouponResponse(BaseModel):
    id: str
    code: str
    description: Optional[str]
    discount_type: DiscountType
    discount_value: float
    min_order_amount: float
    max_discount_amount: Optional[float]
    usage_limit: Optional[int]
    used_count: int
    per_user_limit: int
    is_active: bool
    valid_from: datetime
    valid_until: datetime

    model_config = {"from_attributes": True}


class ApplyCouponRequest(BaseModel):
    code: str
    order_amount: float


class ApplyCouponResponse(BaseModel):
    code: str
    discount_amount: float
    final_amount: float
    message: str
