from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.user import User, UserRole
from app.schemas.profile import ProfileResponse
from app.services.auth_service import AuthService

router = APIRouter()


class StaffCreate(BaseModel):
    phone: str
    name: str
    role: UserRole


class StaffRoleUpdate(BaseModel):
    role: UserRole


@router.get("/", response_model=list[ProfileResponse])
async def list_staff(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """List all staff accounts (kitchen_staff, delivery_agent, admin)."""
    return await AuthService.list_staff(db)


@router.post("/", response_model=ProfileResponse, status_code=status.HTTP_201_CREATED)
async def create_staff(
    body: StaffCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Create a new staff account directly (no OTP needed for staff)."""
    return await AuthService.create_staff(db, body.phone, body.name, body.role)


@router.patch("/{staff_id}/role", response_model=ProfileResponse)
async def update_staff_role(
    staff_id: str,
    body: StaffRoleUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Change the role of a staff member."""
    return await AuthService.update_role(db, staff_id, body.role)


@router.patch("/{staff_id}/toggle-active", response_model=ProfileResponse)
async def toggle_staff_active(
    staff_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Activate or deactivate a staff account."""
    return await AuthService.toggle_user_active(db, staff_id)


@router.delete("/{staff_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_staff(
    staff_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Permanently delete a staff account."""
    await AuthService.delete_user(db, staff_id)
