"""
NiTEBite seed script — inserts sample data for local development.
Idempotent: safe to run multiple times.

Usage:
    docker exec nitebite_api python seed.py
"""
import asyncio
import uuid
from datetime import datetime, timezone, timedelta

from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.models.user import User, UserRole
from app.models.menu import Category, MenuItem
from app.models.coupon import Coupon, DiscountType


async def seed():
    async with AsyncSessionLocal() as db:
        # ── Categories ────────────────────────────────────────────────────────
        cats = {
            "Maggi Bowls": {
                "description": "Hot, loaded Maggi bowls with bold toppings",
                "sort_order": 1,
            },
            "Fries": {
                "description": "Crispy fries with signature seasonings",
                "sort_order": 2,
            },
            "Drinks": {
                "description": "Cold drinks to go with your meal",
                "sort_order": 3,
            },
        }

        cat_ids = {}
        for name, meta in cats.items():
            existing = (await db.execute(select(Category).where(Category.name == name))).scalar_one_or_none()
            if existing:
                cat_ids[name] = existing.id
                print(f"  [skip] Category '{name}' already exists")
            else:
                cat = Category(id=str(uuid.uuid4()), name=name, **meta)
                db.add(cat)
                cat_ids[name] = cat.id
                print(f"  [+] Category '{name}' created")

        await db.flush()

        # ── Reference image mapping for seeded menu items ──────────────────────
        IMAGE_BY_NAME = {
            "Classic Maggi": "/assets/reference/classic-masala-maggi.png",
            "Cheese Maggi": "/assets/reference/cheese-maggi.png",
            "Spicy Masala Maggi": "/assets/reference/maggi-fries.png",
            "Peri Peri Fries": "/assets/reference/peri-peri-fries.png",
            "Cheese Fries": "/assets/reference/loaded-fries.png",
        }

        # ── Menu Items ────────────────────────────────────────────────────────
        items = [
            # Maggi Bowls
            {
                "category": "Maggi Bowls",
                "name": "Classic Maggi",
                "description": "Original Maggi noodles with our secret masala",
                "price": 79.0,
                "is_veg": True,
                "is_bestseller": True,
                "is_spicy": False,
                "sort_order": 1,
            },
            {
                "category": "Maggi Bowls",
                "name": "Spicy Masala Maggi",
                "description": "Extra spicy version with green chillies and garam masala",
                "price": 89.0,
                "is_veg": True,
                "is_bestseller": False,
                "is_spicy": True,
                "sort_order": 2,
            },
            {
                "category": "Maggi Bowls",
                "name": "Cheese Maggi",
                "description": "Loaded with melted processed cheese",
                "price": 109.0,
                "is_veg": True,
                "is_bestseller": True,
                "is_spicy": False,
                "sort_order": 3,
            },
            {
                "category": "Maggi Bowls",
                "name": "Egg Maggi",
                "description": "Classic Maggi topped with a soft-boiled egg",
                "price": 99.0,
                "is_veg": False,
                "is_bestseller": False,
                "is_spicy": False,
                "sort_order": 4,
            },
            # Fries
            {
                "category": "Fries",
                "name": "Salted Fries",
                "description": "Classic crispy fries with sea salt",
                "price": 59.0,
                "is_veg": True,
                "is_bestseller": False,
                "is_spicy": False,
                "sort_order": 1,
            },
            {
                "category": "Fries",
                "name": "Peri Peri Fries",
                "description": "Fries tossed in spicy peri peri seasoning",
                "price": 69.0,
                "is_veg": True,
                "is_bestseller": True,
                "is_spicy": True,
                "sort_order": 2,
            },
            {
                "category": "Fries",
                "name": "Cheese Fries",
                "description": "Loaded fries with cheddar cheese sauce",
                "price": 89.0,
                "is_veg": True,
                "is_bestseller": False,
                "is_spicy": False,
                "sort_order": 3,
            },
            # Drinks
            {
                "category": "Drinks",
                "name": "Cold Coffee",
                "description": "Chilled coffee with milk and sugar",
                "price": 59.0,
                "is_veg": True,
                "is_bestseller": False,
                "is_spicy": False,
                "sort_order": 1,
            },
            {
                "category": "Drinks",
                "name": "Masala Chai",
                "description": "Hot spiced tea — the perfect Maggi companion",
                "price": 29.0,
                "is_veg": True,
                "is_bestseller": True,
                "is_spicy": False,
                "sort_order": 2,
            },
        ]

        for item_data in items:
            cat_name = item_data.pop("category")
            image_url = IMAGE_BY_NAME.get(item_data["name"])
            existing = (await db.execute(
                select(MenuItem).where(MenuItem.name == item_data["name"])
            )).scalar_one_or_none()
            if existing:
                backfilled = False
                if existing.image_url is None and image_url:
                    existing.image_url = image_url
                    backfilled = True
                if backfilled:
                    print(f"  [~] Item '{item_data['name']}' image_url backfilled")
                else:
                    print(f"  [skip] Item '{item_data['name']}' already exists")
                item_data["category"] = cat_name  # restore for loop
                continue
            item = MenuItem(
                id=str(uuid.uuid4()),
                category_id=cat_ids[cat_name],
                image_url=image_url,
                **item_data,
            )
            db.add(item)
            print(f"  [+] Item '{item_data['name']}' created")

        await db.flush()

        # ── Users ─────────────────────────────────────────────────────────────
        staff = [
            {"phone": "+919999999999", "name": "Admin Owner", "role": UserRole.ADMIN},
            {"phone": "+918888888888", "name": "Kitchen Staff 1", "role": UserRole.KITCHEN_STAFF},
            {"phone": "+917777777777", "name": "Delivery Agent 1", "role": UserRole.DELIVERY_AGENT},
        ]
        for s in staff:
            existing = (await db.execute(select(User).where(User.phone == s["phone"]))).scalar_one_or_none()
            if existing:
                print(f"  [skip] User '{s['phone']}' already exists")
            else:
                user = User(id=str(uuid.uuid4()), **s)
                db.add(user)
                print(f"  [+] User '{s['phone']}' ({s['role'].value}) created")

        await db.flush()

        # ── Coupons ───────────────────────────────────────────────────────────
        coupons = [
            {
                "code": "NITEBITE20",
                "description": "20% off on orders above ₹200",
                "discount_type": DiscountType.PERCENTAGE,
                "discount_value": 20.0,
                "min_order_amount": 200.0,
                "max_discount_amount": 100.0,
                "usage_limit": 100,
                "per_user_limit": 1,
                "valid_from": datetime.now(timezone.utc),
                "valid_until": datetime.now(timezone.utc) + timedelta(days=365),
            },
            {
                "code": "FLAT50",
                "description": "₹50 flat off on orders above ₹300",
                "discount_type": DiscountType.FLAT,
                "discount_value": 50.0,
                "min_order_amount": 300.0,
                "max_discount_amount": None,
                "usage_limit": 50,
                "per_user_limit": 1,
                "valid_from": datetime.now(timezone.utc),
                "valid_until": datetime.now(timezone.utc) + timedelta(days=365),
            },
        ]
        for c in coupons:
            existing = (await db.execute(select(Coupon).where(Coupon.code == c["code"]))).scalar_one_or_none()
            if existing:
                print(f"  [skip] Coupon '{c['code']}' already exists")
            else:
                coupon = Coupon(id=str(uuid.uuid4()), **c)
                db.add(coupon)
                print(f"  [+] Coupon '{c['code']}' created")

        await db.commit()
        print("\n✅ Seed complete.")


if __name__ == "__main__":
    asyncio.run(seed())
