"""
CrudeFlow ML Test Suite — Verifies Phase 3 ML anomaly detection, disruption forecasting,
risk scoring, and brief generation.
"""

import asyncio
import sys

sys.path.insert(0, ".")

from ml.anomaly_detector import anomaly_detector
from ml.disruption_forecaster import disruption_forecaster
from ml.risk_scorer import risk_scorer
from ml.brief_generator import brief_generator
from services.vessel_service import vessel_service
from services.chokepoint_service import chokepoint_service
import routers.ml as ml_router


def test_anomaly_detector():
    print("\n--- 1. Testing Anomaly Detector ---")
    vessels = vessel_service.get_all()
    summary = anomaly_detector.fleet_summary(vessels)
    assert summary["totalVessels"] == len(vessels)
    print(f"Total vessels evaluated: {summary['totalVessels']}")
    print(f"Flagged vessels: {summary['flaggedVessels']} ({summary['anomalyRatePct']}%)")
    print(f"Anomalies by type: {summary['anomaliesByType']}")

    # Test individual detection
    single = anomaly_detector.detect(vessels[1])  # Dragon Fortune
    print(f"Sample detection on {single['vesselName']}: threat={single['anomalyScore']}, flags={single['anomaliesCount']}")
    assert single["anomaliesCount"] > 0
    print("✓ Anomaly Detector OK")


def test_disruption_forecaster():
    print("\n--- 2. Testing Disruption Forecaster ---")
    forecasts = disruption_forecaster.forecast_all(horizon_days=7)
    assert len(forecasts) == 5
    for fc in forecasts:
        print(f"[{fc['chokepointName']}] Prob: {fc['disruptionProbability']*100:.0f}%, Delay: +{fc['predictedTransitDelayDays']}d, Reroute: {fc['alternativeRoute']}")
        assert len(fc["forecastSeries"]) == 7

    reroute = disruption_forecaster.predict_reroute_impact("bab-el-mandeb", cargo_volume_kbbl=2000.0)
    print(f"Bab el-Mandeb reroute delta: +{reroute['additionalTransitDays']} days, +${reroute['additionalVoyageCostUsd']:,.0f}")
    assert reroute["additionalTransitDays"] > 0
    print("✓ Disruption Forecaster OK")


def test_risk_scorer():
    print("\n--- 3. Testing Risk Scorer ---")
    score_data = risk_scorer.score()
    print(f"Global Risk Score: {score_data['globalRiskScore']} ({score_data['riskLevel']})")
    print(f"Pillars: {score_data['components']}")
    print(f"Top Driver: {score_data['topDrivers'][0]['name']} (+{score_data['topDrivers'][0]['impactPoints']} pts)")
    assert 0 <= score_data["globalRiskScore"] <= 100
    assert len(score_data["topDrivers"]) > 0

    # Test scenario scoring
    scen_score = risk_scorer.score_scenario("hormuz-blockade")
    print(f"Hormuz Blockade Scenario Score: {scen_score['globalRiskScore']} ({scen_score['riskLevel']})")
    assert scen_score["globalRiskScore"] > score_data["globalRiskScore"]
    print("✓ Risk Scorer OK")


def test_brief_generator():
    print("\n--- 4. Testing Brief Generator ---")
    briefs = brief_generator.list_briefs()
    assert len(briefs) >= 3
    print(f"Cached briefs count: {len(briefs)}")
    print(f"Sample brief title: {briefs[0]['title']}")

    # Dynamic generation
    new_brief = brief_generator.generate_brief()
    print(f"Generated brief: {new_brief['title']}")
    print(f"Summary: {new_brief['executiveSummary'][:120]}...")
    assert new_brief["confidence"] > 0.80

    vessel_brief = brief_generator.generate_vessel_brief("IMO9823401")
    print(f"Vessel brief: {vessel_brief['title']}")
    assert "IMO9823401" in vessel_brief["title"]
    print("✓ Brief Generator OK")


async def async_test_fastapi_endpoints():
    print("\n--- 5. Testing FastAPI ML Router Handlers ---")

    # 1. Anomalies endpoint
    anom_res = await ml_router.get_fleet_anomalies()
    assert "anomalyRatePct" in anom_res
    print(f"API /anomalies response: rate={anom_res['anomalyRatePct']}%, total={anom_res['totalVessels']}")

    # 2. Forecasts endpoint
    fc_all = await ml_router.get_all_chokepoint_forecasts(horizon_days=7)
    assert len(fc_all) == 5
    print(f"API /forecasts response: {len(fc_all)} chokepoints forecasted")

    fc_single = await ml_router.get_chokepoint_forecast("hormuz", horizon_days=7)
    assert fc_single["chokepointId"] == "hormuz"
    print(f"API /forecasts/hormuz: queue={fc_single['currentQueue']}, wait={fc_single['currentWaitHours']}h")

    # 3. Risk Score endpoint
    rs_res = await ml_router.get_risk_score()
    assert "globalRiskScore" in rs_res
    print(f"API /risk-score response: score={rs_res['globalRiskScore']}")

    # 4. Briefs endpoint
    briefs_res = await ml_router.list_ai_briefs(limit=5)
    assert len(briefs_res) > 0
    print(f"API /briefs response: {len(briefs_res)} briefs returned")

    gen_res = await ml_router.generate_ai_brief(None)
    assert "executiveSummary" in gen_res
    print(f"API /briefs/generate response: title='{gen_res['title']}'")

    print("✓ All FastAPI ML router handlers executed successfully")


def test_fastapi_endpoints():
    asyncio.run(async_test_fastapi_endpoints())


if __name__ == "__main__":
    test_anomaly_detector()
    test_disruption_forecaster()
    test_risk_scorer()
    test_brief_generator()
    test_fastapi_endpoints()
    print("\n==========================================")
    print("ALL PHASE 3 ML TESTS PASSED PERFECTLY!")
    print("==========================================")
