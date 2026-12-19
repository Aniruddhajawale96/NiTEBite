import uuid
import random
import string
from datetime import datetime, timezone, date
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import select, func, or_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.order import Order, OrderItem, OrderStatus, PaymentStatus, OrderType, PaymentMethod
from app.models.rating import OrderRating
from app.models.cart import CartItem
from app.models.coupon import Coupon, DiscountType
from app.models.address import Address
from app.models.menu import MenuItem
from app.models.user import User, UserRole
from app.schemas.order import PlaceOrderRequest, OrderStatusUpdate, OrderRatingCreate
from app.websocket.manager import ws_manager


def _generate_order_number() -> str:
    suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
    return f"NB-{suffix}"


class OrderService:

    # ─── Customer ─────────────────────────────────────────────────────────────

    @staticmethod
    async def place_order(db: AsyncSession, user_id: str, body: PlaceOrderRequest) -> Order:
        # Validate delivery address when order_type is delivery
        resolved_address_id: Optional[str] = None
        if body.order_type == OrderType.DELIVERY:
            if not body.delivery_address_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Delivery address is required for delivery orders",
                )
            result = await db.execute(
                select(Address).where(Address.id == body.delivery_address_id, Address.user_id == user_id)
            )
            address = result.scalar_one_or_none()
            if not address:
                raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Delivery address not found")
            resolved_address_id = address.id

        # Load cart
        result = await db.execute(
            select(CartItem)
            .where(CartItem.user_id == user_id)
            .options(selectinload(CartItem.menu_item))
        )
        cart_items = result.scalars().all()
        if not cart_items:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cart is empty")

        # Check all items are still available
        for ci in cart_items:
            if not ci.menu_item.is_available:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"'{ci.menu_item.name}' is currently unavailable",
                )

        # Calculate subtotal
        subtotal = sum(float(ci.menu_item.price) * ci.quantity for ci in cart_items)

        # Apply coupon
        discount_amount = 0.0
        coupon_id = None
        if body.coupon_code:
            now = datetime.now(timezone.utc)
            result = await db.execute(
                select(Coupon).where(
                    Coupon.code == body.coupon_code.upper(),
                    Coupon.is_active == True,
                    Coupon.valid_from <= now,
                    Coupon.valid_until >= now,
                )
            )
            coupon = result.scalar_one_or_none()
            if not coupon:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired coupon")
            if coupon.usage_limit and coupon.used_count >= coupon.usage_limit:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Coupon usage limit reached")
            if subtotal < float(coupon.min_order_amount):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Minimum order amount for this coupon is ₹{coupon.min_order_amount}",
                )

            # ─── Per-user limit: count this user's non-cancelled orders using this coupon ───
            user_usage = await db.scalar(
                select(func.count(Order.id)).where(
                    Order.user_id == user_id,
                    Order.coupon_id == coupon.id,
                    Order.status != OrderStatus.CANCELLED,
                )
            )
            if user_usage >= coupon.per_user_limit:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"You have already used this coupon the maximum number of times ({coupon.per_user_limit})",
                )

            if coupon.discount_type == DiscountType.PERCENTAGE:
                discount_amount = subtotal * (float(coupon.discount_value) / 100)
                if coupon.max_discount_amount:
                    discount_amount = min(discount_amount, float(coupon.max_discount_amount))
            else:
                discount_amount = min(float(coupon.discount_value), subtotal)

            coupon.used_count += 1
            coupon_id = coupon.id

        delivery_fee = 0.0 if body.order_type == OrderType.PICKUP else float(settings.DEFAULT_DELIVERY_FEE)
        total_amount = round(subtotal - discount_amount + delivery_fee, 2)

        # Create order
        order = Order(
            id=str(uuid.uuid4()),
            order_number=_generate_order_number(),
            user_id=user_id,
            delivery_address_id=resolved_address_id,
            coupon_id=coupon_id,
            order_type=body.order_type,
            payment_method=body.payment_method,
            status=OrderStatus.PLACED,
            payment_status=PaymentStatus.PENDING,
            subtotal=round(subtotal, 2),
            discount_amount=round(discount_amount, 2),
            delivery_fee=delivery_fee,
            total_amount=total_amount,
            special_instructions=body.special_instructions,
        )
        db.add(order)
        await db.flush()

        # Create order items
        for ci in cart_items:
            unit_price = float(ci.menu_item.price)
            order_item = OrderItem(
                id=str(uuid.uuid4()),
                order_id=order.id,
                menu_item_id=ci.menu_item_id,
                quantity=ci.quantity,
                unit_price=unit_price,
                total_price=round(unit_price * ci.quantity, 2),
                special_instructions=ci.special_instructions,
            )
            db.add(order_item)
            await db.delete(ci)  # Clear cart

        await db.flush()

        # Notify admin via WebSocket
        await ws_manager.broadcast_to_admins({
            "event": "new_order",
            "order_id": order.id,
            "order_number": order.order_number,
            "total_amount": total_amount,
        })

        # Reload with relationships
        return await OrderService._load_order(db, order.id)

    @staticmethod
    async def calculate_coupon_discount(
        db: AsyncSession, user_id: str, coupon_code: str, subtotal: float
    ) -> dict:
        """Validate a coupon and compute the discount without any side effects
        (no used_count increment). Returns code, discount_amount, final_amount, message."""
        now = datetime.now(timezone.utc)
        result = await db.execute(
            select(Coupon).where(
                Coupon.code == coupon_code.upper(),
                Coupon.is_active == True,
                Coupon.valid_from <= now,
                Coupon.valid_until >= now,
            )
        )
        coupon = result.scalar_one_or_none()
        if not coupon:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired coupon"
            )
        if coupon.usage_limit and coupon.used_count >= coupon.usage_limit:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Coupon usage limit reached"
            )
        if subtotal < float(coupon.min_order_amount):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Minimum order amount for this coupon is ₹{coupon.min_order_amount}",
            )

        # Per-user limit: count this user's non-cancelled orders using this coupon (preview only)
        user_usage = await db.scalar(
            select(func.count(Order.id)).where(
                Order.user_id == user_id,
                Order.coupon_id == coupon.id,
                Order.status != OrderStatus.CANCELLED,
            )
        )
        if user_usage >= coupon.per_user_limit:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"You have already used this coupon the maximum number of times ({coupon.per_user_limit})",
            )

        if coupon.discount_type == DiscountType.PERCENTAGE:
            discount_amount = subtotal * (float(coupon.discount_value) / 100)
            if coupon.max_discount_amount:
                discount_amount = min(discount_amount, float(coupon.max_discount_amount))
        else:
            discount_amount = min(float(coupon.discount_value), subtotal)

        discount_amount = round(discount_amount, 2)
        final_amount = round(subtotal - discount_amount, 2)
        return {
            "code": coupon.code,
            "discount_amount": discount_amount,
            "final_amount": final_amount,
            "message": "Coupon is valid",
        }

    @staticmethod
    async def get_user_orders(db: AsyncSession, user_id: str) -> list[Order]:
        result = await db.execute(
            select(Order).where(Order.user_id == user_id).order_by(Order.placed_at.desc())
        )
        return result.scalars().all()

    @staticmethod
    async def get_order(db: AsyncSession, order_id: str, user_id: Optional[str] = None) -> Order:
        order = await OrderService._load_order(db, order_id)
        if user_id and order.user_id != user_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
        return order

    @staticmethod
    async def cancel_order(db: AsyncSession, order_id: str, user_id: str) -> Order:
        order = await OrderService._load_order(db, order_id)
        if order.user_id != user_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
        if order.status != OrderStatus.PLACED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Order can only be cancelled when status is PLACED",
            )
        order.status = OrderStatus.CANCELLED
        await db.flush()
        await ws_manager.broadcast_to_admins({"event": "order_cancelled", "order_id": order_id})
        return order

    @staticmethod
    async def rate_order(
        db: AsyncSession, order_id: str, user_id: str, body: OrderRatingCreate
    ) -> OrderRating:
        order = await OrderService._load_order(db, order_id)
        if order.user_id != user_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")
        if order.status != OrderStatus.DELIVERED:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Can only rate orders with status DELIVERED",
            )
        if order.rating:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Order has already been rated"
            )
        rating = OrderRating(
            id=str(uuid.uuid4()),
            order_id=order_id,
            user_id=user_id,
            rating=body.rating,
            comment=body.comment,
        )
        db.add(rating)
        await db.flush()
        await db.refresh(rating)
        return rating

    # ─── Admin ────────────────────────────────────────────────────────────────

    @staticmethod
    async def get_all_orders(
        db: AsyncSession,
        status: Optional[OrderStatus] = None,
        search: Optional[str] = None,
    ) -> list[Order]:
        query = (
            select(Order)
            .options(
                selectinload(Order.user),
                selectinload(Order.delivery_agent),
                selectinload(Order.delivery_address),
                selectinload(Order.items).selectinload(OrderItem.menu_item),
            )
        )
        if status:
            query = query.where(Order.status == status)
        if search:
            term = f"%{search.strip()}%"
            query = query.join(Order.user).where(
                or_(
                    Order.order_number.ilike(term),
                    User.name.ilike(term),
                    User.phone.ilike(term),
                )
            )
        result = await db.execute(query.order_by(Order.placed_at.desc()))
        return result.scalars().all()

    @staticmethod
    async def update_status(db: AsyncSession, order_id: str, body: OrderStatusUpdate, updated_by: str) -> Order:
        order = await OrderService._load_order(db, order_id)
        order.status = body.status
        if body.estimated_delivery_time is not None:
            order.estimated_delivery_time = body.estimated_delivery_time
        if body.payment_status is not None:
            order.payment_status = body.payment_status
        if body.status == OrderStatus.CONFIRMED and not order.confirmed_at:
            order.confirmed_at = datetime.now(timezone.utc)
        if body.status == OrderStatus.DELIVERED:
            if not order.delivered_at:
                order.delivered_at = datetime.now(timezone.utc)
            if body.payment_status is None:
                order.payment_status = PaymentStatus.PAID
        await db.flush()

        # Notify customer & admin portals
        await ws_manager.send_to_user(order.user_id, {
            "event": "order_status_update",
            "order_id": order_id,
            "status": body.status.value,
            "estimated_delivery_time": body.estimated_delivery_time,
        })
        await ws_manager.broadcast_to_admins({
            "event": "order_updated",
            "order_id": order_id,
            "order_number": order.order_number,
            "status": body.status.value,
        })
        return await OrderService._load_order(db, order_id)

    @staticmethod
    async def assign_agent(db: AsyncSession, order_id: str, agent_id: str) -> Order:
        # Validate agent exists and has delivery role
        result = await db.execute(
            select(User).where(User.id == agent_id, User.role == UserRole.DELIVERY_AGENT)
        )
        if not result.scalar_one_or_none():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Delivery agent not found")
        order = await OrderService._load_order(db, order_id)
        order.assigned_agent_id = agent_id
        await db.flush()
        await ws_manager.broadcast_to_admins({
            "event": "order_updated",
            "order_id": order_id,
            "order_number": order.order_number,
            "assigned_agent_id": agent_id,
        })
        return await OrderService._load_order(db, order_id)

    # ─── Analytics ────────────────────────────────────────────────────────────

    @staticmethod
    async def get_dashboard_summary(db: AsyncSession) -> dict:
        today = datetime.now(timezone.utc).date()
        today_start = datetime.combine(today, datetime.min.time()).replace(tzinfo=timezone.utc)

        total_today = await db.scalar(
            select(func.count(Order.id)).where(Order.placed_at >= today_start)
        )
        revenue_today = await db.scalar(
            select(func.sum(Order.total_amount)).where(
                Order.placed_at >= today_start,
                Order.status != OrderStatus.CANCELLED,
            )
        )
        active_orders = await db.scalar(
            select(func.count(Order.id)).where(
                Order.status.in_([
                    OrderStatus.PLACED, OrderStatus.CONFIRMED,
                    OrderStatus.PREPARING, OrderStatus.OUT_FOR_DELIVERY,
                ])
            )
        )
        total_customers = await db.scalar(
            select(func.count(User.id)).where(User.role == UserRole.CUSTOMER)
        )

        return {
            "orders_today": total_today or 0,
            "revenue_today": float(revenue_today or 0),
            "active_orders": active_orders or 0,
            "total_customers": total_customers or 0,
        }

    @staticmethod
    async def get_revenue_report(
        db: AsyncSession,
        from_date: Optional[date] = None,
        to_date: Optional[date] = None,
    ) -> list[dict]:
        query = select(
            func.date(Order.placed_at).label("date"),
            func.count(Order.id).label("order_count"),
            func.sum(Order.total_amount).label("revenue"),
        ).where(Order.status != OrderStatus.CANCELLED)

        if from_date:
            query = query.where(Order.placed_at >= datetime.combine(from_date, datetime.min.time()).replace(tzinfo=timezone.utc))
        if to_date:
            query = query.where(Order.placed_at <= datetime.combine(to_date, datetime.max.time()).replace(tzinfo=timezone.utc))

        result = await db.execute(query.group_by(func.date(Order.placed_at)).order_by(func.date(Order.placed_at)))
        rows = result.all()
        return [{"date": str(r.date), "order_count": r.order_count, "revenue": float(r.revenue or 0)} for r in rows]

    @staticmethod
    async def get_popular_items(db: AsyncSession, limit: int = 10) -> list[dict]:
        result = await db.execute(
            select(
                MenuItem.id,
                MenuItem.name,
                func.sum(OrderItem.quantity).label("total_ordered"),
            )
            .join(OrderItem, OrderItem.menu_item_id == MenuItem.id)
            .join(Order, Order.id == OrderItem.order_id)
            .where(Order.status != OrderStatus.CANCELLED)
            .group_by(MenuItem.id, MenuItem.name)
            .order_by(func.sum(OrderItem.quantity).desc())
            .limit(limit)
        )
        rows = result.all()
        return [{"id": r.id, "name": r.name, "total_ordered": r.total_ordered} for r in rows]

    # ─── Helper ───────────────────────────────────────────────────────────────

    @staticmethod
    async def _load_order(db: AsyncSession, order_id: str) -> Order:
        result = await db.execute(
            select(Order)
            .where(Order.id == order_id)
            .options(
                selectinload(Order.user),
                selectinload(Order.delivery_agent),
                selectinload(Order.delivery_address),
                selectinload(Order.coupon),
                selectinload(Order.rating),
                selectinload(Order.items).selectinload(OrderItem.menu_item),
            )
        )
        order = result.scalar_one_or_none()
        if not order:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
        return order
