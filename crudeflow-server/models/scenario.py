from __future__ import annotations
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field

RiskLevel = Literal["normal", "elevated", "critical"]


class ScenarioShock(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    name: str
    shortName: str
    description: str
    icon: str
    targetChokepoint: Optional[str] = None
    brentDeltaPct: float
    wtiDeltaPct: float
    freightMultiplier: float
    transitDelayDays: float
    shortfallMbbd: float
    affectedRegions: List[str] = Field(default_factory=list)
    severity: RiskLevel
    isActive: Optional[bool] = False


class ScenarioActivateRequest(BaseModel):
    scenario_id: str


class ScenarioImpact(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    scenarioId: str
    brentDeltaPct: float
    wtiDeltaPct: float
    freightMultiplier: float
    transitDelayDays: float
    shortfallMbbd: float
    affectedRegions: List[str]
    severity: RiskLevel
