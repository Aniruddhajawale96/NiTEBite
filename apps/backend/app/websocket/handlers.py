from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, status
from jose import JWTError
from sqlalchemy import select

from app.core.security import decode_token
from app.core.database import AsyncSessionLocal
from app.models.user import User, UserRole
from app.websocket.manager import ws_manager

router = APIRouter()


async def _authenticate_ws(token: str) -> User | None:
    """Decode JWT from WebSocket query param and return the User, or None."""
    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            return None
        user_id = payload.get("sub")
    except JWTError:
        return None

    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.id == user_id, User.is_active == True))
        return result.scalar_one_or_none()


@router.websocket("/orders/{order_id}")
async def customer_order_ws(
    websocket: WebSocket,
    order_id: str,
    token: str = Query(...),
):
    """
    Customer connects here to receive real-time status updates for a specific order.
    URL: ws://<host>/ws/orders/<order_id>?token=<access_token>
    """
    user = await _authenticate_ws(token)
    if not user:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    await ws_manager.connect_user(user.id, websocket)
    try:
        # Keep the connection alive; we only push from the server side
        while True:
            await websocket.receive_text()   # client can send pings; we ignore them
    except WebSocketDisconnect:
        await ws_manager.disconnect_user(user.id, websocket)


@router.websocket("/admin/orders")
async def admin_orders_ws(
    websocket: WebSocket,
    token: str = Query(...),
):
    """
    Admin / kitchen staff connects here to receive real-time new order notifications.
    URL: ws://<host>/ws/admin/orders?token=<access_token>
    """
    user = await _authenticate_ws(token)
    if not user or user.role not in (UserRole.ADMIN, UserRole.KITCHEN_STAFF):
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    await ws_manager.connect_admin(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        await ws_manager.disconnect_admin(websocket)
