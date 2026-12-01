from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_active_customer
from app.models.user import User
from app.schemas.cart import CartItemAdd, CartItemUpdate, CartResponse
from app.services.cart_service import CartService

router = APIRouter()


@router.get("/", response_model=CartResponse)
async def get_cart(
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Return the current user's cart."""
    return await CartService.get_cart(db, current_user.id)


@router.post("/", response_model=CartResponse, status_code=status.HTTP_201_CREATED)
async def add_to_cart(
    body: CartItemAdd,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Add an item to the cart. If the item already exists, quantity is incremented."""
    return await CartService.add_item(db, current_user.id, body)


@router.put("/{item_id}", response_model=CartResponse)
async def update_cart_item(
    item_id: str,
    body: CartItemUpdate,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Update quantity or instructions for a cart item."""
    return await CartService.update_item(db, current_user.id, item_id, body)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_cart_item(
    item_id: str,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Remove a single item from the cart."""
    await CartService.remove_item(db, current_user.id, item_id)


@router.delete("/", status_code=status.HTTP_204_NO_CONTENT)
async def clear_cart(
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Clear the entire cart."""
    await CartService.clear_cart(db, current_user.id)
