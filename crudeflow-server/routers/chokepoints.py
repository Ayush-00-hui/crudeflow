"""
Chokepoint router — list all chokepoints or fetch one by ID.
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from services.chokepoint_service import chokepoint_service

router = APIRouter(prefix="/api/v1", tags=["chokepoints"])


@router.get("/chokepoints")
async def list_chokepoints():
    """Return all monitored chokepoints."""
    return [cp.model_dump() for cp in chokepoint_service.get_all()]


@router.get("/chokepoints/{chokepoint_id}")
async def get_chokepoint(chokepoint_id: str):
    """Return a single chokepoint by its string ID, or 404 if not found."""
    cp = chokepoint_service.get_by_id(chokepoint_id)
    if cp is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Chokepoint '{chokepoint_id}' not found.",
        )
    return cp.model_dump()
