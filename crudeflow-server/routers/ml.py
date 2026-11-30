"""
CrudeFlow ML Router — Endpoints for Anomaly Detection, Disruption Forecasting, Risk Scoring, and AI Briefs.
"""

from __future__ import annotations

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, HTTPException, Query, status

from ml.anomaly_detector import anomaly_detector
from ml.brief_generator import brief_generator
from ml.disruption_forecaster import disruption_forecaster
from ml.risk_scorer import risk_scorer
from models.ml import BriefGenerateRequest
from services.chokepoint_service import chokepoint_service
from services.scenario_service import scenario_service
from services.vessel_service import vessel_service

router = APIRouter(prefix="/api/v1/ml", tags=["machine-learning"])


# ---------------------------------------------------------------------------
# AIS Anomaly Detection Endpoints
# ---------------------------------------------------------------------------

@router.get("/anomalies")
async def get_fleet_anomalies():
    """
    Returns ML anomaly detection summary across the active global tanker fleet,
    including IsolationForest outlier metrics, AIS spoofing flags, and dark fleet signatures.
    """
    vessels = vessel_service.get_all()
    return anomaly_detector.fleet_summary(vessels)


@router.post("/anomalies/detect")
async def detect_vessel_anomaly(vessel_payload: Dict[str, Any]):
    """
    Runs ML anomaly detection inference on an individual vessel telemetry record.
    """
    result = anomaly_detector.detect(vessel_payload)
    return result


@router.get("/anomalies/vessel/{imo}")
async def get_vessel_anomalies(imo: str):
    """
    Evaluates anomalies and sanctions exposure for a specific vessel by IMO.
    """
    vessel = vessel_service.get_by_imo(imo)
    if not vessel:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vessel with IMO '{imo}' not found",
        )
    return anomaly_detector.detect(vessel)


# ---------------------------------------------------------------------------
# Disruption Forecasting Endpoints
# ---------------------------------------------------------------------------

@router.get("/forecasts")
async def get_all_chokepoint_forecasts(
    horizon_days: int = Query(default=7, ge=1, le=30, description="Forecast horizon in days"),
):
    """
    Returns multi-horizon disruption and queuing forecasts for all 5 global maritime chokepoints
    (Hormuz, Malacca, Bab el-Mandeb, Suez, Bosporus).
    """
    h = horizon_days if isinstance(horizon_days, int) else 7
    active_scenario = scenario_service.get_active()
    shock_dict = active_scenario.model_dump() if active_scenario else None
    return disruption_forecaster.forecast_all(horizon_days=h, scenario_shock=shock_dict)


@router.get("/forecasts/{chokepoint_id}")
async def get_chokepoint_forecast(
    chokepoint_id: str,
    horizon_days: int = Query(default=7, ge=1, le=30, description="Forecast horizon in days"),
):
    """
    Returns time-series queuing progression, wait-hour confidence intervals,
    and alternative corridor rerouting options for a specific chokepoint.
    """
    h = horizon_days if isinstance(horizon_days, int) else 7
    cp = chokepoint_service.get_by_id(chokepoint_id)
    if not cp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Chokepoint '{chokepoint_id}' not found",
        )
    active_scenario = scenario_service.get_active()
    shock_dict = active_scenario.model_dump() if active_scenario else None
    return disruption_forecaster.forecast(
        chokepoint_id=chokepoint_id,
        horizon_days=h,
        scenario_shock=shock_dict,
    )


@router.get("/forecasts/{chokepoint_id}/reroute")
async def get_reroute_analysis(
    chokepoint_id: str,
    cargo_volume_kbbl: float = Query(default=2000.0, ge=100.0, description="Cargo volume in thousands of barrels"),
):
    """
    Evaluates alternative voyage routing economics, bunker fuel costs, and transit delay days.
    """
    analysis = disruption_forecaster.predict_reroute_impact(
        chokepoint_id=chokepoint_id,
        cargo_volume_kbbl=cargo_volume_kbbl,
    )
    if "error" in analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=analysis["error"],
        )
    return analysis


# ---------------------------------------------------------------------------
# Global Risk Scoring Endpoints
# ---------------------------------------------------------------------------

@router.get("/risk-score")
async def get_risk_score():
    """
    Returns the composite Global Energy Supply Disruption Index (0-100),
    including 5-pillar orthogonal decomposition, top drivers, and 14-day historical trend.
    """
    return risk_scorer.score()


@router.get("/risk-score/scenario/{scenario_id}")
async def get_scenario_risk_score(scenario_id: str):
    """
    Evaluates risk score impact under a specific shock scenario.
    """
    return risk_scorer.score_scenario(scenario_id)


# ---------------------------------------------------------------------------
# AI Geopolitical Intelligence Briefs Endpoints
# ---------------------------------------------------------------------------

@router.get("/briefs")
async def list_ai_briefs(
    limit: int = Query(default=10, ge=1, le=50, description="Max briefs to return"),
):
    """
    Returns institutional-grade geopolitical intelligence briefs synthesized from live signals.
    """
    return brief_generator.list_briefs(limit=limit)


@router.post("/briefs/generate")
async def generate_ai_brief(body: Optional[BriefGenerateRequest] = None):
    """
    Synthesizes a new intelligence brief for current market conditions,
    an active scenario shock, or an individual vessel.
    """
    if body and body.imo:
        return brief_generator.generate_vessel_brief(body.imo)
    if body and body.scenario_id:
        return brief_generator.generate_scenario_brief(body.scenario_id)

    return brief_generator.generate_brief()
