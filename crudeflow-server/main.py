"""
CrudeFlow FastAPI — main entry point
WebSocket broadcast loop + all routers + health endpoint
"""

from __future__ import annotations

import asyncio
import json
import time
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from core.config import settings
from core.websocket_manager import manager
from ml.risk_scorer import risk_scorer
from routers import alerts, chokepoints, ml, refinery, scenarios, telemetry, vessels
from services.alert_service import alert_service
from services.chokepoint_service import chokepoint_service
from services.commodity_service import commodity_service
from services.vessel_service import vessel_service

# ---------------------------------------------------------------------------
# Tick tasks
# ---------------------------------------------------------------------------

async def _commodity_loop() -> None:
    """Broadcast COMMODITY_TICK every COMMODITY_TICK_MS ms."""
    interval = settings.COMMODITY_TICK_MS / 1000
    while True:
        await asyncio.sleep(interval)
        prices = commodity_service.tick()
        await manager.broadcast_typed(
            "COMMODITY_TICK",
            {"commodities": [p.model_dump() for p in prices]},
        )


async def _vessel_loop() -> None:
    """Broadcast VESSEL_POSITIONS every VESSEL_TICK_MS ms."""
    interval = settings.VESSEL_TICK_MS / 1000
    while True:
        await asyncio.sleep(interval)
        positions = vessel_service.tick()
        await manager.broadcast_typed("VESSEL_POSITIONS", {"positions": positions})


async def _chokepoint_loop() -> None:
    """Broadcast CHOKEPOINT_UPDATE every CHOKEPOINT_TICK_MS ms."""
    interval = settings.CHOKEPOINT_TICK_MS / 1000
    while True:
        await asyncio.sleep(interval)
        chokepoints_data = chokepoint_service.tick()
        await manager.broadcast_typed(
            "CHOKEPOINT_UPDATE",
            {"chokepoints": [c.model_dump() for c in chokepoints_data]},
        )


async def _alert_loop() -> None:
    """Broadcast ALERT_NEW every ALERT_TICK_MS ms."""
    interval = settings.ALERT_TICK_MS / 1000
    while True:
        await asyncio.sleep(interval)
        alert = alert_service.next_alert()
        await manager.broadcast_typed("ALERT_NEW", {"alert": alert.model_dump()})


async def _risk_score_loop() -> None:
    """Broadcast RISK_SCORE_UPDATE with ML 5-pillar breakdown every VESSEL_TICK_MS ms (5s)."""
    interval = settings.VESSEL_TICK_MS / 1000
    while True:
        await asyncio.sleep(interval)
        score_data = risk_scorer.score()
        await manager.broadcast_typed(
            "RISK_SCORE_UPDATE",
            {
                "globalRiskScore": score_data["globalRiskScore"],
                "riskLevel": score_data["riskLevel"],
                "components": score_data["components"],
                "topDrivers": score_data["topDrivers"],
            },
        )


async def _heartbeat_loop() -> None:
    """Broadcast HEARTBEAT every HEARTBEAT_MS ms."""
    interval = settings.HEARTBEAT_MS / 1000
    while True:
        await asyncio.sleep(interval)
        await manager.broadcast_typed(
            "HEARTBEAT",
            {"serverTime": datetime.now(timezone.utc).isoformat()},
        )


# ---------------------------------------------------------------------------
# Lifespan
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    tasks = [
        asyncio.create_task(_commodity_loop()),
        asyncio.create_task(_vessel_loop()),
        asyncio.create_task(_chokepoint_loop()),
        asyncio.create_task(_alert_loop()),
        asyncio.create_task(_risk_score_loop()),
        asyncio.create_task(_heartbeat_loop()),
    ]
    try:
        yield
    finally:
        for t in tasks:
            t.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

app = FastAPI(
    title="CrudeFlow API",
    version="2.0.0",
    description="Real-time crude oil supply chain intelligence platform",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.CORS_ORIGIN, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------
app.include_router(telemetry.router)
app.include_router(vessels.router)
app.include_router(chokepoints.router)
app.include_router(alerts.router)
app.include_router(scenarios.router)
app.include_router(refinery.router)
app.include_router(ml.router)


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------

@app.get("/health", tags=["meta"])
async def health():
    return {
        "status": "ok",
        "version": "2.0.0",
        "connected_clients": manager.connection_count,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


# ---------------------------------------------------------------------------
# WebSocket /ws
# ---------------------------------------------------------------------------

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    # Send welcome snapshot immediately
    snapshot = commodity_service.get_all()
    welcome = {
        "type": "COMMODITY_TICK",
        "payload": {"commodities": [p.model_dump() for p in snapshot]},
    }
    import json as _json
    await websocket.send_text(_json.dumps(welcome))
    try:
        while True:
            # Keep the connection alive; handle ping/pong
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                if msg.get("type") == "ping":
                    await websocket.send_text(
                        json.dumps({"type": "pong", "timestamp": time.time()})
                    )
            except json.JSONDecodeError:
                pass  # ignore malformed messages
    except WebSocketDisconnect:
        await manager.disconnect(websocket)
