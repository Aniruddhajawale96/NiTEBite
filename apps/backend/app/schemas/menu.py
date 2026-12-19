from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime


# ─── Category ─────────────────────────────────────────────────────────────────

class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_active: bool = True
    sort_order: int = 0


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None


class CategoryResponse(CategoryBase):
    id: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ─── Menu Item ────────────────────────────────────────────────────────────────

class MenuItemBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    image_url: Optional[str] = None
    is_available: bool = True
    is_bestseller: bool = False
    is_spicy: bool = False
    is_veg: bool = True
    sort_order: int = 0

    @field_validator("price")
    @classmethod
    def price_must_be_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("Price must be greater than 0")
        return round(v, 2)


class MenuItemCreate(MenuItemBase):
    category_id: str


class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    is_available: Optional[bool] = None
    is_bestseller: Optional[bool] = None
    is_spicy: Optional[bool] = None
    is_veg: Optional[bool] = None
    sort_order: Optional[int] = None
    category_id: Optional[str] = None


class MenuItemResponse(MenuItemBase):
    id: str
    category_id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CategoryWithItemsResponse(CategoryResponse):
    items: list[MenuItemResponse] = []

    model_config = {"from_attributes": True}


# ─── Store Config ─────────────────────────────────────────────────────────────

class StoreConfigResponse(BaseModel):
    delivery_fee: float
    currency: str = "INR"

    model_config = {"from_attributes": True}
