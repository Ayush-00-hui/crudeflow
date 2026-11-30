from __future__ import annotations
from typing import List, Literal, Optional, Dict, Any
from pydantic import BaseModel, ConfigDict, Field
from models.vessel import Vessel, AISFlag, RiskLevel

AnomalyType = Literal["spoofing", "dark_activity", "route_deviation", "speed_anomaly"]
AnomalySeverity = Literal["info", "warning", "critical"]


class DetectedAnomaly(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    imo: str
    vesselName: str
    type: AnomalyType
    severity: AnomalySeverity
    description: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    anomalyScore: float
    recommendation: str
    detectedAt: str


class FleetAnomalySummary(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    totalVessels: int
    flaggedVessels: int
    anomalyRatePct: float
    anomaliesByType: Dict[str, int]
    highRiskVessels: List[Vessel]


class ForecastDataPoint(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    day: int
    date: str
    predictedQueue: int
    predictedWaitHours: float
    lowerConfidenceHours: float
    upperConfidenceHours: float
    disruptionProbability: float


class ChokepointForecast(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    chokepointId: str
    chokepointName: str
    horizonDays: int
    currentQueue: int
    currentWaitHours: float
    disruptionProbability: float
    predictedTransitDelayDays: float
    throughputAtRiskMbbd: float
    forecastSeries: List[ForecastDataPoint]
    alternativeRoute: Optional[str] = None
    rerouteDelayDays: Optional[float] = None


class RiskDriver(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    name: str
    impactPoints: float
    category: str
    description: str


class RiskScoreBreakdown(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    globalRiskScore: float
    riskLevel: RiskLevel
    components: Dict[str, float]
    confidence: float
    topDrivers: List[RiskDriver]
    historicalTrend: Optional[List[Dict[str, Any]]] = None


class BriefGenerateRequest(BaseModel):
    scenario_id: Optional[str] = None
    focus: Optional[str] = None
    imo: Optional[str] = None
