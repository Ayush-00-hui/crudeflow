"""
Refinery router — returns static refinery and inventory data.
"""

from __future__ import annotations

from fastapi import APIRouter

from data.mock_refinery import REFINERY_DATA

router = APIRouter(prefix="/api/v1", tags=["refinery"])


@router.get("/refinery")
async def get_refinery_data():
    """
    Returns combined refinery intelligence:
    - inventories: regional inventory levels
    - crackSpreads: 12-month crack spread time series
    - importDependency: regional crude import reliance matrix
    - freightRates: tanker freight rate history
    """
    return REFINERY_DATA
