"""
Dev-only endpoints — only mounted when APP_ENV=development.
NEVER expose these in production.
"""
from fastapi import APIRouter, HTTPException, status
import redis.asyncio as aioredis

from app.core.config import settings

router = APIRouter()

OTP_PREFIX = "otp:"


@router.get("/otp/{phone}", summary="[DEV ONLY] Read OTP from Redis")
async def peek_otp(phone: str):
    """
    Read the current OTP stored in Redis for a phone number.
    Use this to test the auth flow locally without real SMS.

    Example: GET /api/v1/dev/otp/+919876543210
    """
    async with aioredis.from_url(settings.REDIS_URL, decode_responses=True) as r:
        otp = await r.get(f"{OTP_PREFIX}{phone}")

    if not otp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No OTP found for this phone. Call send-otp first.",
        )
    return {"phone": phone, "otp": otp, "warning": "DEV ONLY — never expose in production"}
