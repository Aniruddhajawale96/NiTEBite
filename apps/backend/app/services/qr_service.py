import io

import qrcode
from fastapi import HTTPException, status
from jose import JWTError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import create_qr_token, decode_token, create_access_token, create_refresh_token
from app.models.user import User
from app.schemas.auth import TokenResponse


class QRService:

    @staticmethod
    async def generate_qr_for_user(db: AsyncSession, user: User) -> bytes:
        """
        Generate a QR code PNG for the given user.
        The QR encodes a URL: <FRONTEND_BASE_URL>/qr-login?token=<signed_jwt>
        """
        token = create_qr_token(user.id)

        # Persist token on user so we can regenerate/revoke
        user.qr_token = token
        await db.flush()

        url = f"{settings.FRONTEND_BASE_URL}/qr-login?token={token}"

        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=10,
            border=4,
        )
        qr.add_data(url)
        qr.make(fit=True)

        img = qr.make_image(fill_color="black", back_color="white")
        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        return buffer.getvalue()

    @staticmethod
    async def validate_qr_token(db: AsyncSession, token: str) -> TokenResponse:
        """
        Validate the QR token and return JWT access + refresh tokens.
        Called by the frontend after the customer scans their QR.
        """
        try:
            payload = decode_token(token)
            if payload.get("type") != "qr":
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid QR token")
            user_id = payload.get("sub")
        except JWTError:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired QR token")

        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user or not user.is_active:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")

        # Verify token matches stored QR token (allows revocation by regenerating)
        if user.qr_token != token:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="QR token has been invalidated")

        return TokenResponse(
            access_token=create_access_token(user.id),
            refresh_token=create_refresh_token(user.id),
        )
