import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.cart import CartItem
from app.models.menu import MenuItem
from app.schemas.cart import CartItemAdd, CartItemUpdate, CartItemResponse, CartResponse


class CartService:

    @staticmethod
    async def _get_cart_items(db: AsyncSession, user_id: str) -> list[CartItem]:
        result = await db.execute(
            select(CartItem)
            .where(CartItem.user_id == user_id)
            .options(selectinload(CartItem.menu_item))
            .order_by(CartItem.created_at)
        )
        return result.scalars().all()

    @staticmethod
    def _build_response(items: list[CartItem]) -> CartResponse:
        cart_items = []
        subtotal = 0.0
        for item in items:
            item_total = float(item.menu_item.price) * item.quantity
            subtotal += item_total
            cart_items.append(CartItemResponse(
                id=item.id,
                menu_item=item.menu_item,
                quantity=item.quantity,
                special_instructions=item.special_instructions,
                item_total=round(item_total, 2),
                created_at=item.created_at,
            ))
        return CartResponse(items=cart_items, subtotal=round(subtotal, 2), item_count=len(cart_items))

    @staticmethod
    async def get_cart(db: AsyncSession, user_id: str) -> CartResponse:
        items = await CartService._get_cart_items(db, user_id)
        return CartService._build_response(items)

    @staticmethod
    async def add_item(db: AsyncSession, user_id: str, body: CartItemAdd) -> CartResponse:
        # Check item exists and is available
        result = await db.execute(
            select(MenuItem).where(MenuItem.id == body.menu_item_id, MenuItem.is_available == True)
        )
        menu_item = result.scalar_one_or_none()
        if not menu_item:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found or unavailable")

        # If already in cart, increment quantity
        result = await db.execute(
            select(CartItem).where(
                CartItem.user_id == user_id,
                CartItem.menu_item_id == body.menu_item_id,
            )
        )
        existing = result.scalar_one_or_none()
        if existing:
            existing.quantity += body.quantity
            if body.special_instructions is not None:
                existing.special_instructions = body.special_instructions
        else:
            cart_item = CartItem(
                id=str(uuid.uuid4()),
                user_id=user_id,
                menu_item_id=body.menu_item_id,
                quantity=body.quantity,
                special_instructions=body.special_instructions,
            )
            db.add(cart_item)

        await db.flush()
        items = await CartService._get_cart_items(db, user_id)
        return CartService._build_response(items)

    @staticmethod
    async def update_item(db: AsyncSession, user_id: str, item_id: str, body: CartItemUpdate) -> CartResponse:
        result = await db.execute(
            select(CartItem).where(CartItem.id == item_id, CartItem.user_id == user_id)
        )
        cart_item = result.scalar_one_or_none()
        if not cart_item:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

        cart_item.quantity = body.quantity
        if body.special_instructions is not None:
            cart_item.special_instructions = body.special_instructions

        await db.flush()
        items = await CartService._get_cart_items(db, user_id)
        return CartService._build_response(items)

    @staticmethod
    async def remove_item(db: AsyncSession, user_id: str, item_id: str) -> None:
        result = await db.execute(
            select(CartItem).where(CartItem.id == item_id, CartItem.user_id == user_id)
        )
        cart_item = result.scalar_one_or_none()
        if not cart_item:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")
        await db.delete(cart_item)

    @staticmethod
    async def clear_cart(db: AsyncSession, user_id: str) -> None:
        items = await CartService._get_cart_items(db, user_id)
        for item in items:
            await db.delete(item)
