from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from app.core.config import settings
from app.core.database import get_db
from app.schemas.menu import (
    CategoryWithItemsResponse,
    CategoryResponse,
    MenuItemResponse,
    StoreConfigResponse,
)
from app.services.menu_service import MenuService

router = APIRouter()


@router.get("/", response_model=list[CategoryWithItemsResponse])
async def get_full_menu(db: AsyncSession = Depends(get_db)):
    """Return all active categories with their available items."""
    return await MenuService.get_full_menu(db)


@router.get("/categories", response_model=list[CategoryResponse])
async def get_categories(db: AsyncSession = Depends(get_db)):
    """Return all active categories (without items)."""
    return await MenuService.get_categories(db)


@router.get("/items", response_model=list[MenuItemResponse])
async def get_items(
    category_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    is_veg: Optional[bool] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Return available menu items. Optionally filter by category, search term, or veg flag."""
    return await MenuService.get_items(db, category_id=category_id, search=search, is_veg=is_veg)


@router.get("/items/{item_id}", response_model=MenuItemResponse)
async def get_item(item_id: str, db: AsyncSession = Depends(get_db)):
    """Return a single menu item by ID."""
    return await MenuService.get_item_by_id(db, item_id)


@router.get("/config", response_model=StoreConfigResponse)
async def get_store_config():
    """Return public store configuration (delivery fee, currency)."""
    return {"delivery_fee": float(settings.DEFAULT_DELIVERY_FEE), "currency": "INR"}
