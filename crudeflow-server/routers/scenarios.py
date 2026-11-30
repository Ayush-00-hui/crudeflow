from __future__ import annotations

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from services.scenario_service import scenario_service

router = APIRouter(prefix="/api/v1", tags=["scenarios"])


class ActivateRequest(BaseModel):
    scenario_id: str


@router.get("/scenarios")
async def list_scenarios():
    return [s.model_dump() for s in scenario_service.get_all()]


@router.post("/scenarios/activate", status_code=status.HTTP_200_OK)
async def activate_scenario(body: ActivateRequest):
    impact = scenario_service.activate(body.scenario_id)
    if impact is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Scenario '{body.scenario_id}' not found",
        )
    return impact.model_dump()


@router.delete("/scenarios/active", status_code=status.HTTP_200_OK)
async def clear_active_scenario():
    scenario_service.clear()
    return {"cleared": True}


@router.get("/scenarios/active")
async def get_active_scenario():
    active = scenario_service.get_active()
    return active.model_dump() if active else None
