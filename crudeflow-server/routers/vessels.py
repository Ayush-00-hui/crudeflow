"""
Vessel router — browse all vessels or look up one by IMO.
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from services.vessel_service import vessel_service

router = APIRouter(prefix="/api/v1", tags=["vessels"])


@router.get("/vessels")
async def list_vessels():
    """Return all tracked vessels."""
    return [v.model_dump() for v in vessel_service.get_all()]


@router.get("/vessels/{imo}")
async def get_vessel(imo: str):
    """Return a single vessel by IMO number, or 404 if not found."""
    vessel = vessel_service.get_by_imo(imo)
    if vessel is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vessel with IMO '{imo}' not found.",
        )
    return vessel.model_dump()
