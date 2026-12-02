import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

import redis.asyncio as aioredis
from fastapi import HTTPException, status
from jose import JWTError
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    generate_otp, create_access_token,
    create_refresh_token, decode_token,
)
from app.models.user import User, UserRole
from app.models.address import Address
from app.schemas.auth import TokenResponse
from app.schemas.profile import ProfileUpdate, AddressCreate, AddressUpdate
from app.services.sms_service import SMSService

OTP_PREFIX = "otp:"
REFRESH_PREFIX = "refresh:"


def _redis() -> aioredis.Redis:
    return aioredis.from_url(settings.REDIS_URL, decode_responses=True)


class AuthService:

    # ─── Token issuing (shared) ───────────────────────────────────────────────

    @staticmethod
    async def issue_tokens(user_id: str) -> TokenResponse:
        """
        Create an access + refresh token pair and register the refresh
        token in Redis. EVERY flow that issues tokens (OTP verify,
        QR validate, token refresh) must go through here — otherwise
        the refresh token is not accepted by /auth/refresh.
        """
        access_token = create_access_token(user_id)
        refresh_token = create_refresh_token(user_id)

        async with _redis() as r:
            await r.setex(
                f"{REFRESH_PREFIX}{user_id}",
                settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
                refresh_token,
            )

        return TokenResponse(access_token=access_token, refresh_token=refresh_token)

    # ─── OTP ──────────────────────────────────────────────────────────────────

    # ─── OTP ──────────────────────────────────────────────────────────────────

    @staticmethod
    async def send_otp(db: AsyncSession, phone: str) -> None:
        otp = generate_otp()
        # Store OTP in Redis FIRST (always — so dev peek endpoint can retrieve it)
        async with _redis() as r:
            key = f"{OTP_PREFIX}{phone}"
            await r.setex(key, settings.OTP_EXPIRE_MINUTES * 60, otp)

        sent = await SMSService.send_otp(phone, otp)
        if not sent and settings.APP_ENV != "development":
            # In dev, SMS failure is expected (mock key) — don't block the flow
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Failed to send OTP. Try again.",
            )

    @staticmethod
    async def verify_otp(db: AsyncSession, phone: str, otp: str) -> TokenResponse:
        async with _redis() as r:
            key = f"{OTP_PREFIX}{phone}"
            stored_otp = await r.get(key)

        if not stored_otp or stored_otp != otp:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid or expired OTP",
            )

        # Delete OTP immediately after use
        async with _redis() as r:
            await r.delete(f"{OTP_PREFIX}{phone}")

        # Get or create user
        result = await db.execute(select(User).where(User.phone == phone))
        user = result.scalar_one_or_none()
        if not user:
            user = User(id=str(uuid.uuid4()), phone=phone, role=UserRole.CUSTOMER)
            db.add(user)
            await db.flush()

        return await AuthService.issue_tokens(user.id)

    @staticmethod
    async def refresh_tokens(db: AsyncSession, refresh_token: str) -> TokenResponse:
        try:
            payload = decode_token(refresh_token)
            if payload.get("type") != "refresh":
                raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")
            user_id = payload.get("sub")
        except JWTError:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

        async with _redis() as r:
            stored = await r.get(f"{REFRESH_PREFIX}{user_id}")
        if stored != refresh_token:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token revoked")

        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user or not user.is_active:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")

        return await AuthService.issue_tokens(user.id)

    # ─── Profile ──────────────────────────────────────────────────────────────

    @staticmethod
    async def update_profile(db: AsyncSession, user: User, body: ProfileUpdate) -> User:
        if body.name is not None:
            user.name = body.name
        await db.flush()
        return user

    @staticmethod
    async def get_user_by_id(db: AsyncSession, user_id: str) -> User:
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        return user

    @staticmethod
    async def list_customers(db: AsyncSession, search: Optional[str] = None) -> list[User]:
        query = select(User).where(User.role == UserRole.CUSTOMER)
        if search:
            query = query.where(
                or_(User.phone.ilike(f"%{search}%"), User.name.ilike(f"%{search}%"))
            )
        result = await db.execute(query.order_by(User.created_at.desc()))
        return result.scalars().all()

    @staticmethod
    async def list_staff(db: AsyncSession) -> list[User]:
        result = await db.execute(
            select(User).where(User.role != UserRole.CUSTOMER).order_by(User.created_at.desc())
        )
        return result.scalars().all()

    @staticmethod
    async def create_staff(db: AsyncSession, phone: str, name: str, role: UserRole) -> User:
        result = await db.execute(select(User).where(User.phone == phone))
        if result.scalar_one_or_none():
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Phone already registered")
        user = User(id=str(uuid.uuid4()), phone=phone, name=name, role=role)
        db.add(user)
        await db.flush()
        return user

    @staticmethod
    async def update_role(db: AsyncSession, user_id: str, role: UserRole) -> User:
        user = await AuthService.get_user_by_id(db, user_id)
        user.role = role
        await db.flush()
        return user

    @staticmethod
    async def toggle_user_active(db: AsyncSession, user_id: str) -> User:
        user = await AuthService.get_user_by_id(db, user_id)
        user.is_active = not user.is_active
        await db.flush()
        return user

    @staticmethod
    async def delete_user(db: AsyncSession, user_id: str) -> None:
        user = await AuthService.get_user_by_id(db, user_id)
        await db.delete(user)

    # ─── Addresses ────────────────────────────────────────────────────────────

    @staticmethod
    async def get_addresses(db: AsyncSession, user_id: str) -> list[Address]:
        result = await db.execute(
            select(Address).where(Address.user_id == user_id).order_by(Address.is_default.desc())
        )
        return result.scalars().all()

    @staticmethod
    async def add_address(db: AsyncSession, user_id: str, body: AddressCreate) -> Address:
        if body.is_default:
            existing = (await db.execute(
                select(Address).where(Address.user_id == user_id, Address.is_default == True)
            )).scalars().all()
            for a in existing:
                a.is_default = False

        address = Address(id=str(uuid.uuid4()), user_id=user_id, **body.model_dump())
        db.add(address)
        await db.flush()
        return address

    @staticmethod
    async def update_address(db: AsyncSession, user_id: str, address_id: str, body: AddressUpdate) -> Address:
        result = await db.execute(
            select(Address).where(Address.id == address_id, Address.user_id == user_id)
        )
        address = result.scalar_one_or_none()
        if not address:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Address not found")

        for field, value in body.model_dump(exclude_unset=True).items():
            setattr(address, field, value)

        if body.is_default:
            existing = (await db.execute(
                select(Address).where(
                    Address.user_id == user_id,
                    Address.is_default == True,
                    Address.id != address_id,
                )
            )).scalars().all()
            for a in existing:
                a.is_default = False

        await db.flush()
        return address

    @staticmethod
    async def delete_address(db: AsyncSession, user_id: str, address_id: str) -> None:
        result = await db.execute(
            select(Address).where(Address.id == address_id, Address.user_id == user_id)
        )
        address = result.scalar_one_or_none()
        if not address:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Address not found")
        await db.delete(address)
