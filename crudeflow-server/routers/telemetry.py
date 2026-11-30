"""
Telemetry snapshot router — single endpoint that bundles all live state.
"""

from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter

from ml.risk_scorer import risk_scorer
from services.commodity_service import commodity_service
from services.vessel_service import vessel_service
from services.chokepoint_service import chokepoint_service
from services.alert_service import alert_service

router = APIRouter(prefix="/api/v1", tags=["telemetry"])


@router.get("/telemetry/snapshot")
async def get_snapshot():
    """
    Returns a point-in-time snapshot of all live data streams:
    commodities, vessels, chokepoints, alerts, globalRiskScore,
    activeVesselCount, and timestamp.
    """
    commodities = commodity_service.get_all()
    vessels = vessel_service.get_all()
    chokepoints = chokepoint_service.get_all()
    alerts = alert_service.get_recent(limit=20)

    # Derive global risk score using ML risk_scorer model
    risk_data = risk_scorer.score()
    global_risk = risk_data.get("globalRiskScore", 42.0)

    return {
        "commodities": [c.model_dump() for c in commodities],
        "vessels": [v.model_dump() for v in vessels],
        "chokepoints": [cp.model_dump() for cp in chokepoints],
        "alerts": [a.model_dump() for a in alerts],
        "globalRiskScore": global_risk,
        "activeVesselCount": len(vessels),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
