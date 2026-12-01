from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.user import User
from app.schemas.menu import (
    CategoryCreate, CategoryUpdate, CategoryResponse,
    MenuItemCreate, MenuItemUpdate, MenuItemResponse,
)
from app.schemas.coupon import CouponCreate, CouponUpdate, CouponResponse
from app.services.menu_service import MenuService

router = APIRouter()


# ─── Categories ───────────────────────────────────────────────────────────────

@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(
    body: CategoryCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.create_category(db, body)


@router.put("/categories/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: str,
    body: CategoryUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.update_category(db, category_id, body)


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(
    category_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    await MenuService.delete_category(db, category_id)


# ─── Menu Items ───────────────────────────────────────────────────────────────

@router.post("/items", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
async def create_item(
    body: MenuItemCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.create_item(db, body)


@router.put("/items/{item_id}", response_model=MenuItemResponse)
async def update_item(
    item_id: str,
    body: MenuItemUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.update_item(db, item_id, body)


@router.patch("/items/{item_id}/toggle", response_model=MenuItemResponse)
async def toggle_item_availability(
    item_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Toggle an item's availability on/off instantly."""
    return await MenuService.toggle_availability(db, item_id)


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_item(
    item_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    await MenuService.delete_item(db, item_id)


# ─── Coupons ──────────────────────────────────────────────────────────────────

@router.get("/coupons", response_model=list[CouponResponse])
async def list_coupons(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.list_coupons(db)


@router.post("/coupons", response_model=CouponResponse, status_code=status.HTTP_201_CREATED)
async def create_coupon(
    body: CouponCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.create_coupon(db, body)


@router.put("/coupons/{coupon_id}", response_model=CouponResponse)
async def update_coupon(
    coupon_id: str,
    body: CouponUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.update_coupon(db, coupon_id, body)


@router.delete("/coupons/{coupon_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_coupon(
    coupon_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    await MenuService.delete_coupon(db, coupon_id)
