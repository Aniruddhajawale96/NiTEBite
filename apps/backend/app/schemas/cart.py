from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime

from app.schemas.menu import MenuItemResponse


class CartItemAdd(BaseModel):
    menu_item_id: str
    quantity: int = 1
    special_instructions: Optional[str] = None

    @field_validator("quantity")
    @classmethod
    def quantity_must_be_positive(cls, v: int) -> int:
        if v < 1:
            raise ValueError("Quantity must be at least 1")
        return v


class CartItemUpdate(BaseModel):
    quantity: int
    special_instructions: Optional[str] = None

    @field_validator("quantity")
    @classmethod
    def quantity_must_be_positive(cls, v: int) -> int:
        if v < 1:
            raise ValueError("Quantity must be at least 1")
        return v


class CartItemResponse(BaseModel):
    id: str
    menu_item: MenuItemResponse
    quantity: int
    special_instructions: Optional[str]
    item_total: float
    created_at: datetime

    model_config = {"from_attributes": True}


class CartResponse(BaseModel):
    items: list[CartItemResponse]
    subtotal: float
    item_count: int
