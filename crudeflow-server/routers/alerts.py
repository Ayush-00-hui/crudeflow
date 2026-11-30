"""
Alerts router — retrieve recent alerts with optional limit.
"""

from __future__ import annotations

from fastapi import APIRouter, Query

from services.alert_service import alert_service

router = APIRouter(prefix="/api/v1", tags=["alerts"])


@router.get("/alerts")
async def list_alerts(
    limit: int = Query(default=20, ge=1, le=200, description="Max alerts to return"),
):
    """Return the most recent *limit* alerts sorted by timestamp descending."""
    return [a.model_dump() for a in alert_service.get_recent(limit=limit)]
