import io
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from PIL import Image, UnidentifiedImageError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import require_admin
from app.models.user import User
from app.schemas.menu import (
    CategoryCreate, CategoryUpdate, CategoryResponse, CategoryWithItemsResponse,
    MenuItemCreate, MenuItemUpdate, MenuItemResponse,
)
from app.schemas.coupon import CouponCreate, CouponUpdate, CouponResponse
from app.services.menu_service import MenuService

router = APIRouter()

ALLOWED_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB


def _upload_dir() -> Path:
    path = Path(settings.UPLOAD_DIR)
    path.mkdir(parents=True, exist_ok=True)
    return path


def _is_cloudinary_configured() -> bool:
    """Return True only when real (non-placeholder) Cloudinary credentials are set."""
    vals = (
        settings.CLOUDINARY_CLOUD_NAME.strip(),
        settings.CLOUDINARY_API_KEY.strip(),
        settings.CLOUDINARY_API_SECRET.strip(),
    )
    return all(vals) and not any(v.startswith("your_") for v in vals)


# ─── Admin Full Menu (includes inactive categories & unavailable items) ───────

@router.get("/", response_model=list[CategoryWithItemsResponse])
async def get_admin_menu(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """List all categories (active & inactive) with all menu items (available & unavailable)."""
    return await MenuService.get_admin_full_menu(db)


# ─── Images ───────────────────────────────────────────────────────────────────

@router.get("/images")
async def list_uploaded_images(_: User = Depends(require_admin)):
    """List all locally uploaded menu images."""
    upload_dir = _upload_dir()
    files = []
    for p in upload_dir.iterdir():
        if p.is_file() and p.suffix.lower() in ALLOWED_IMAGE_EXTS:
            stat = p.stat()
            files.append({
                "filename": p.name,
                "url": f"/uploads/{p.name}",
                "size": stat.st_size,
                "created_at": datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat(),
            })
    files.sort(key=lambda f: f["created_at"], reverse=True)
    return files


@router.post("/upload-image", status_code=status.HTTP_201_CREATED)
async def upload_menu_image(
    file: UploadFile = File(...),
    _: User = Depends(require_admin),
):
    """Upload an image for menu items or categories (Cloudinary when configured, local /uploads otherwise)."""
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_IMAGE_EXTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext or 'unknown'}'. Allowed: PNG, JPG, JPEG, WEBP, GIF.",
        )

    data = await file.read()
    if not data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty")
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image must be 5 MB or smaller",
        )

    # Validate actual image bytes via Pillow
    try:
        img = Image.open(io.BytesIO(data))
        img.verify()
    except (UnidentifiedImageError, Exception):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or corrupted image file")

    if _is_cloudinary_configured():
        import cloudinary
        import cloudinary.uploader

        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
        )
        res = cloudinary.uploader.upload(data, folder="nitebite/menu")
        return {
            "filename": Path(res.get("public_id", "image")).name,
            "url": res["secure_url"],
            "size": len(data),
        }

    filename = f"{uuid.uuid4().hex}{ext}"
    dest = _upload_dir() / filename
    dest.write_bytes(data)
    return {
        "filename": filename,
        "url": f"/uploads/{filename}",
        "size": len(data),
    }


@router.delete("/images/{filename}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_uploaded_image(
    filename: str,
    _: User = Depends(require_admin),
):
    """Delete an uploaded menu image by filename."""
    safe_name = Path(filename).name
    if safe_name != filename or safe_name in (".", ".."):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid filename")
    target = _upload_dir() / safe_name
    if not target.exists() or not target.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Image not found")
    target.unlink()


# ─── Categories ───────────────────────────────────────────────────────────────

@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(
    body: CategoryCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.create_category(db, body)


@router.put("/categories/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: str,
    body: CategoryUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.update_category(db, category_id, body)


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(
    category_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    await MenuService.delete_category(db, category_id)


# ─── Menu Items ───────────────────────────────────────────────────────────────

@router.post("/items", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
async def create_item(
    body: MenuItemCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.create_item(db, body)


@router.put("/items/{item_id}", response_model=MenuItemResponse)
async def update_item(
    item_id: str,
    body: MenuItemUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.update_item(db, item_id, body)


@router.patch("/items/{item_id}/toggle", response_model=MenuItemResponse)
async def toggle_item_availability(
    item_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Toggle an item's availability on/off instantly."""
    return await MenuService.toggle_availability(db, item_id)


@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_item(
    item_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    await MenuService.delete_item(db, item_id)


# ─── Coupons ──────────────────────────────────────────────────────────────────

@router.get("/coupons", response_model=list[CouponResponse])
async def list_coupons(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.list_coupons(db)


@router.post("/coupons", response_model=CouponResponse, status_code=status.HTTP_201_CREATED)
async def create_coupon(
    body: CouponCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.create_coupon(db, body)


@router.put("/coupons/{coupon_id}", response_model=CouponResponse)
async def update_coupon(
    coupon_id: str,
    body: CouponUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    return await MenuService.update_coupon(db, coupon_id, body)


@router.delete("/coupons/{coupon_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_coupon(
    coupon_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_admin),
):
    await MenuService.delete_coupon(db, coupon_id)
