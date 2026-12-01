from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_active_customer
from app.models.user import User
from app.schemas.profile import (
    ProfileUpdate, ProfileResponse,
    AddressCreate, AddressUpdate, AddressResponse,
)
from app.services.auth_service import AuthService
from app.services.order_service import OrderService
from app.schemas.order import OrderListResponse

router = APIRouter()


# ─── Profile ──────────────────────────────────────────────────────────────────

@router.get("/", response_model=ProfileResponse)
async def get_profile(current_user: User = Depends(get_current_active_customer)):
    """Return the current user's profile."""
    return current_user


@router.put("/", response_model=ProfileResponse)
async def update_profile(
    body: ProfileUpdate,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Update profile fields (name)."""
    return await AuthService.update_profile(db, current_user, body)


# ─── Addresses ────────────────────────────────────────────────────────────────

@router.get("/addresses", response_model=list[AddressResponse])
async def get_addresses(
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Return all saved delivery addresses."""
    return await AuthService.get_addresses(db, current_user.id)


@router.post("/addresses", response_model=AddressResponse, status_code=status.HTTP_201_CREATED)
async def add_address(
    body: AddressCreate,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Add a new delivery address."""
    return await AuthService.add_address(db, current_user.id, body)


@router.put("/addresses/{address_id}", response_model=AddressResponse)
async def update_address(
    address_id: str,
    body: AddressUpdate,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Update a delivery address."""
    return await AuthService.update_address(db, current_user.id, address_id, body)


@router.delete("/addresses/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_address(
    address_id: str,
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Delete a delivery address."""
    await AuthService.delete_address(db, current_user.id, address_id)


# ─── Order history (convenience shortcut on profile) ─────────────────────────

@router.get("/orders", response_model=list[OrderListResponse])
async def get_order_history(
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """Return the customer's full order history."""
    return await OrderService.get_user_orders(db, current_user.id)
