import asyncio
import json
import logging
from datetime import datetime, timezone
from typing import Any

from fastapi import WebSocket

logger = logging.getLogger(__name__)

_seq_counter: int = 0


def _next_seq() -> int:
    global _seq_counter
    _seq_counter += 1
    return _seq_counter


class ConnectionManager:
    """Manages all active WebSocket connections and provides broadcast helpers."""

    def __init__(self) -> None:
        self._active: list[WebSocket] = []
        self._lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket) -> None:
        await websocket.accept()
        async with self._lock:
            self._active.append(websocket)
        logger.info("Client connected. Total connections: %d", len(self._active))

    async def disconnect(self, websocket: WebSocket) -> None:
        async with self._lock:
            try:
                self._active.remove(websocket)
            except ValueError:
                pass
        logger.info("Client disconnected. Total connections: %d", len(self._active))

    async def broadcast(self, message: dict[str, Any]) -> None:
        """Send a raw JSON-serialisable dict to all connected clients."""
        payload = json.dumps(message)
        dead: list[WebSocket] = []
        async with self._lock:
            targets = list(self._active)

        for ws in targets:
            try:
                await ws.send_text(payload)
            except Exception:
                logger.warning("Send failed; marking client for removal.")
                dead.append(ws)

        if dead:
            async with self._lock:
                for ws in dead:
                    try:
                        self._active.remove(ws)
                    except ValueError:
                        pass

    async def broadcast_typed(self, type: str, payload: dict[str, Any]) -> None:
        """Wrap payload in the standard envelope and broadcast to all clients.

        Envelope shape:
            {
                "type":      str,
                "payload":   dict,
                "timestamp": ISO-8601 UTC string,
                "seq_id":    int   (monotonically increasing per process)
            }
        """
        envelope: dict[str, Any] = {
            "type": type,
            "payload": payload,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "seq_id": _next_seq(),
        }
        await self.broadcast(envelope)

    @property
    def connection_count(self) -> int:
        return len(self._active)


# Shared singleton — import this everywhere
manager = ConnectionManager()
