import asyncio
import json
from typing import Any

from fastapi import WebSocket


class ConnectionManager:
    """
    Manages active WebSocket connections.

    Two pools:
    - _user_connections  : keyed by user_id  → customer order tracking
    - _admin_connections : list of open admin dashboard sockets
    """

    def __init__(self):
        self._user_connections: dict[str, list[WebSocket]] = {}
        self._admin_connections: list[WebSocket] = []
        self._lock = asyncio.Lock()

    # ─── Customer ─────────────────────────────────────────────────────────────

    async def connect_user(self, user_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        async with self._lock:
            self._user_connections.setdefault(user_id, []).append(websocket)

    async def disconnect_user(self, user_id: str, websocket: WebSocket) -> None:
        async with self._lock:
            conns = self._user_connections.get(user_id, [])
            if websocket in conns:
                conns.remove(websocket)
            if not conns:
                self._user_connections.pop(user_id, None)

    async def send_to_user(self, user_id: str, payload: dict[str, Any]) -> None:
        conns = self._user_connections.get(user_id, [])
        dead: list[WebSocket] = []
        for ws in conns:
            try:
                await ws.send_text(json.dumps(payload))
            except Exception:
                dead.append(ws)
        for ws in dead:
            await self.disconnect_user(user_id, ws)

    # ─── Admin ────────────────────────────────────────────────────────────────

    async def connect_admin(self, websocket: WebSocket) -> None:
        await websocket.accept()
        async with self._lock:
            self._admin_connections.append(websocket)

    async def disconnect_admin(self, websocket: WebSocket) -> None:
        async with self._lock:
            if websocket in self._admin_connections:
                self._admin_connections.remove(websocket)

    async def broadcast_to_admins(self, payload: dict[str, Any]) -> None:
        dead: list[WebSocket] = []
        for ws in list(self._admin_connections):
            try:
                await ws.send_text(json.dumps(payload))
            except Exception:
                dead.append(ws)
        for ws in dead:
            await self.disconnect_admin(ws)

    # ─── Stats ────────────────────────────────────────────────────────────────

    def active_user_count(self) -> int:
        return sum(len(v) for v in self._user_connections.values())

    def active_admin_count(self) -> int:
        return len(self._admin_connections)


# Single shared instance used across the app
ws_manager = ConnectionManager()
