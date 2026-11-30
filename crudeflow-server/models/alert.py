from __future__ import annotations
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field

AlertSeverity = Literal["info", "warning", "critical"]
AlertCategory = Literal["AIS", "GEOPOLITICAL", "WEATHER", "PORT", "OPEC"]


class Alert(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    timestamp: str
    severity: AlertSeverity
    category: AlertCategory
    title: str
    body: str
    affectedChokepoints: List[str] = Field(default_factory=list)
    affectedVessels: List[str] = Field(default_factory=list)
    confidence: float = Field(default=0.85, ge=0.0, le=1.0)
    isExpanded: Optional[bool] = False


class RiskBrief(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    timestamp: str
    title: str
    executiveSummary: str
    keyRisks: List[str] = Field(default_factory=list)
    affectedCorridors: List[str] = Field(default_factory=list)
    priceImpactEstimate: str
    confidence: float
    timeframe: str
