import uuid
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.menu import Category, MenuItem
from app.models.coupon import Coupon
from app.schemas.menu import CategoryCreate, CategoryUpdate, MenuItemCreate, MenuItemUpdate
from app.schemas.coupon import CouponCreate, CouponUpdate


class MenuService:

    # ─── Public menu reads ────────────────────────────────────────────────────

    @staticmethod
    async def get_full_menu(db: AsyncSession) -> list[Category]:
        result = await db.execute(
            select(Category)
            .where(Category.is_active == True)
            .options(selectinload(Category.items))
            .order_by(Category.sort_order)
        )
        categories = result.scalars().all()
        # Filter out unavailable items
        for cat in categories:
            cat.items = sorted([i for i in cat.items if i.is_available], key=lambda x: x.sort_order)
        return categories

    @staticmethod
    async def get_admin_full_menu(db: AsyncSession) -> list[Category]:
        """Return all categories (including inactive) and all items (including unavailable) for admin management."""
        result = await db.execute(
            select(Category)
            .options(selectinload(Category.items))
            .order_by(Category.sort_order, Category.created_at)
        )
        categories = result.scalars().all()
        for cat in categories:
            cat.items = sorted(cat.items, key=lambda x: (x.sort_order, x.name.lower()))
        return categories

    @staticmethod
    async def get_categories(db: AsyncSession) -> list[Category]:
        result = await db.execute(
            select(Category).where(Category.is_active == True).order_by(Category.sort_order)
        )
        return result.scalars().all()

    @staticmethod
    async def get_items(
        db: AsyncSession,
        category_id: Optional[str] = None,
        search: Optional[str] = None,
        is_veg: Optional[bool] = None,
    ) -> list[MenuItem]:
        query = select(MenuItem).where(MenuItem.is_available == True)
        if category_id:
            query = query.where(MenuItem.category_id == category_id)
        if search:
            query = query.where(MenuItem.name.ilike(f"%{search}%"))
        if is_veg is not None:
            query = query.where(MenuItem.is_veg == is_veg)
        result = await db.execute(query.order_by(MenuItem.sort_order))
        return result.scalars().all()

    @staticmethod
    async def get_item_by_id(db: AsyncSession, item_id: str) -> MenuItem:
        result = await db.execute(select(MenuItem).where(MenuItem.id == item_id))
        item = result.scalar_one_or_none()
        if not item:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
        return item

    # ─── Admin: Category CRUD ─────────────────────────────────────────────────

    @staticmethod
    async def create_category(db: AsyncSession, body: CategoryCreate) -> Category:
        category = Category(id=str(uuid.uuid4()), **body.model_dump())
        db.add(category)
        await db.flush()
        return category

    @staticmethod
    async def update_category(db: AsyncSession, category_id: str, body: CategoryUpdate) -> Category:
        result = await db.execute(select(Category).where(Category.id == category_id))
        category = result.scalar_one_or_none()
        if not category:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
        for field, value in body.model_dump(exclude_unset=True).items():
            setattr(category, field, value)
        await db.flush()
        return category

    @staticmethod
    async def delete_category(db: AsyncSession, category_id: str) -> None:
        result = await db.execute(select(Category).where(Category.id == category_id))
        category = result.scalar_one_or_none()
        if not category:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
        await db.delete(category)

    # ─── Admin: MenuItem CRUD ─────────────────────────────────────────────────

    @staticmethod
    async def create_item(db: AsyncSession, body: MenuItemCreate) -> MenuItem:
        # Validate category exists
        result = await db.execute(select(Category).where(Category.id == body.category_id))
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
        item = MenuItem(id=str(uuid.uuid4()), **body.model_dump())
        db.add(item)
        await db.flush()
        return item

    @staticmethod
    async def update_item(db: AsyncSession, item_id: str, body: MenuItemUpdate) -> MenuItem:
        result = await db.execute(select(MenuItem).where(MenuItem.id == item_id))
        item = result.scalar_one_or_none()
        if not item:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
        for field, value in body.model_dump(exclude_unset=True).items():
            setattr(item, field, value)
        await db.flush()
        return item

    @staticmethod
    async def toggle_availability(db: AsyncSession, item_id: str) -> MenuItem:
        result = await db.execute(select(MenuItem).where(MenuItem.id == item_id))
        item = result.scalar_one_or_none()
        if not item:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
        item.is_available = not item.is_available
        await db.flush()
        return item

    @staticmethod
    async def delete_item(db: AsyncSession, item_id: str) -> None:
        result = await db.execute(select(MenuItem).where(MenuItem.id == item_id))
        item = result.scalar_one_or_none()
        if not item:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
        await db.delete(item)

    # ─── Admin: Coupon CRUD ───────────────────────────────────────────────────

    @staticmethod
    async def list_coupons(db: AsyncSession) -> list[Coupon]:
        result = await db.execute(select(Coupon).order_by(Coupon.created_at.desc()))
        return result.scalars().all()

    @staticmethod
    async def create_coupon(db: AsyncSession, body: CouponCreate) -> Coupon:
        result = await db.execute(select(Coupon).where(Coupon.code == body.code))
        if result.scalar_one_or_none():
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Coupon code already exists")
        coupon = Coupon(id=str(uuid.uuid4()), **body.model_dump())
        db.add(coupon)
        await db.flush()
        return coupon

    @staticmethod
    async def update_coupon(db: AsyncSession, coupon_id: str, body: CouponUpdate) -> Coupon:
        result = await db.execute(select(Coupon).where(Coupon.id == coupon_id))
        coupon = result.scalar_one_or_none()
        if not coupon:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Coupon not found")
        for field, value in body.model_dump(exclude_unset=True).items():
            setattr(coupon, field, value)
        await db.flush()
        return coupon

    @staticmethod
    async def delete_coupon(db: AsyncSession, coupon_id: str) -> None:
        result = await db.execute(select(Coupon).where(Coupon.id == coupon_id))
        coupon = result.scalar_one_or_none()
        if not coupon:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Coupon not found")
        await db.delete(coupon)
