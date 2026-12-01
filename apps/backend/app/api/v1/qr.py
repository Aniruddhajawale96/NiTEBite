from fastapi import APIRouter, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_active_customer
from app.models.user import User
from app.services.qr_service import QRService

router = APIRouter()


@router.get("/generate", summary="Generate QR code for the current user")
async def generate_qr(
    current_user: User = Depends(get_current_active_customer),
    db: AsyncSession = Depends(get_db),
):
    """
    Generate a QR code image (PNG) for the current user.
    Scanning the QR opens the frontend with the user pre-authenticated.
    """
    qr_bytes = await QRService.generate_qr_for_user(db, current_user)
    return Response(content=qr_bytes, media_type="image/png")


@router.get("/validate/{token}", summary="Validate a QR token and return JWT tokens")
async def validate_qr(
    token: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Validate a QR token (scanned from customer QR code).
    Returns JWT access + refresh tokens so the frontend can log the user in.
    """
    return await QRService.validate_qr_token(db, token)
