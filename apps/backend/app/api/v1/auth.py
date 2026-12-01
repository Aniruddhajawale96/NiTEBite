from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.database import get_db
from app.schemas.auth import (
    SendOTPRequest, VerifyOTPRequest, RefreshTokenRequest,
    TokenResponse, OTPSentResponse,
)
from app.services.auth_service import AuthService

router = APIRouter()
limiter = Limiter(key_func=get_remote_address)


@router.post("/send-otp", response_model=OTPSentResponse, status_code=status.HTTP_200_OK)
@limiter.limit("5/minute")
async def send_otp(
    request: Request,
    body: SendOTPRequest,
    db: AsyncSession = Depends(get_db),
):
    """Send OTP to the given phone number via Fast2SMS."""
    await AuthService.send_otp(db, body.phone)
    return OTPSentResponse(message="OTP sent successfully", phone=body.phone)


@router.post("/verify-otp", response_model=TokenResponse, status_code=status.HTTP_200_OK)
@limiter.limit("10/minute")
async def verify_otp(
    request: Request,
    body: VerifyOTPRequest,
    db: AsyncSession = Depends(get_db),
):
    """Verify OTP and return JWT access + refresh tokens."""
    tokens = await AuthService.verify_otp(db, body.phone, body.otp)
    return tokens


@router.post("/refresh", response_model=TokenResponse, status_code=status.HTTP_200_OK)
async def refresh_token(
    body: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
):
    """Exchange a valid refresh token for a new access token."""
    tokens = await AuthService.refresh_tokens(db, body.refresh_token)
    return tokens
