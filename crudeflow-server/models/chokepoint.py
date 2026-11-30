from __future__ import annotations
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field

RiskLevel = Literal["normal", "elevated", "critical"]


class Chokepoint(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    name: str
    shortName: str
    lat: float
    lon: float
    vesselQueueCount: int
    avgWaitTimeHours: float
    dailyThroughputMbbd: float
    disruptionRiskScore: float
    riskLevel: RiskLevel
    affectedRoutes: List[str] = Field(default_factory=list)
    geopoliticalContext: str
    transitFeePctCargo: float


class ChokepointUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    chokepoints: List[Chokepoint]
    timestamp: str
    seq_id: Optional[int] = Field(default=None, alias="seqId")
