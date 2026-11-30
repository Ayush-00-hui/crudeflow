from __future__ import annotations
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field

RiskLevel = Literal["normal", "elevated", "critical"]
VesselType = Literal["VLCC", "Suezmax", "Aframax", "MR"]


class AISFlag(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    type: Literal["spoofing", "dark_activity", "route_deviation", "speed_anomaly"]
    description: str
    confidence: float = Field(..., ge=0.0, le=1.0)


class Vessel(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    imo: str
    name: str
    type: VesselType
    flag: str
    flagEmoji: str
    cargoGrade: str
    cargoVolume: float
    originPort: str
    destinationRefinery: str
    originCountry: str
    destinationCountry: str
    lat: float
    lon: float
    heading: float
    speed: float
    etaDays: float
    riskLevel: RiskLevel
    aisFlags: List[AISFlag] = Field(default_factory=list)
    routeId: str
    color: str


class VesselPosition(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    imo: str
    lat: float
    lon: float
    heading: float
    speed: Optional[float] = None
