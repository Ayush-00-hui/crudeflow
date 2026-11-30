"""
CrudeFlow ML — Chokepoint Congestion & Disruption Forecaster
Multi-horizon queue dynamics, logistic disruption probabilities, and alternative corridor routing.
"""

from __future__ import annotations

import math
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

import numpy as np
from scipy.stats import norm

from services.chokepoint_service import chokepoint_service

# Baseline rated daily transit capacities (vessels / day)
CHOKEPOINT_DAILY_CAPACITY: Dict[str, float] = {
    "hormuz": 70.0,         # ~21.0 Mbbd
    "malacca": 85.0,        # ~16.2 Mbbd
    "bab-el-mandeb": 28.0,  # ~6.2 Mbbd normal, severely impaired currently
    "suez": 48.0,           # ~4.8 Mbbd
    "bosporus": 38.0,       # ~3.1 Mbbd
}

CHOKEPOINT_NORMAL_QUEUE: Dict[str, int] = {
    "hormuz": 30,
    "malacca": 22,
    "bab-el-mandeb": 14,
    "suez": 20,
    "bosporus": 24,
}

REROUTE_ALTERNATIVES: Dict[str, Dict[str, Any]] = {
    "hormuz": {
        "alternativeRoute": "Saudi East-West Petroline (Yanbu Red Sea Terminal)",
        "capacityMbbd": 5.0,
        "rerouteDelayDays": 3.0,
        "additionalCostUsdPerBbl": 2.40,
        "description": "Divert crude via 1,200km Petroline pipeline to Yanbu on the Red Sea, bypassing the Strait of Hormuz.",
    },
    "bab-el-mandeb": {
        "alternativeRoute": "Cape of Good Hope Circumnavigation",
        "capacityMbbd": 12.0,
        "rerouteDelayDays": 14.2,
        "additionalCostUsdPerBbl": 5.80,
        "description": "Reroute laden VLCCs and Suezmaxes around the southern tip of Africa (+3,800nm, +14.2 days voyage).",
    },
    "suez": {
        "alternativeRoute": "Cape of Good Hope (Ballast & Laden diversion)",
        "capacityMbbd": 10.0,
        "rerouteDelayDays": 12.5,
        "additionalCostUsdPerBbl": 4.90,
        "description": "Divert European/US Gulf trades around Africa or use the SUMED pipeline (Ain Sukhna to Sidi Kerir).",
    },
    "malacca": {
        "alternativeRoute": "Lombok and Makassar Straits Corridor",
        "capacityMbbd": 6.5,
        "rerouteDelayDays": 3.5,
        "additionalCostUsdPerBbl": 1.95,
        "description": "Deepwater alternative south of Indonesia for ultra-large crude carriers navigating to East Asia.",
    },
    "bosporus": {
        "alternativeRoute": "Baku-Tbilisi-Ceyhan (BTC) Pipeline / Trans-Balkan",
        "capacityMbbd": 1.2,
        "rerouteDelayDays": 4.0,
        "additionalCostUsdPerBbl": 2.10,
        "description": "Pipeline injection into Mediterranean terminals avoiding Turkish Straits navigation permits.",
    },
}


class DisruptionForecaster:
    """
    Predicts chokepoint queuing pressure, transit delay trajectories, and disruption probabilities.
    Integrates queuing theory with empirical shock multipliers.
    """

    def forecast(
        self,
        chokepoint_id: str,
        horizon_days: int = 7,
        scenario_shock: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Generates probabilistic time-series forecast for a specific chokepoint.
        """
        cp = chokepoint_service.get_by_id(chokepoint_id)
        if not cp:
            return {
                "status": "error",
                "message": f"Chokepoint '{chokepoint_id}' not found",
                "chokepointId": chokepoint_id,
            }

        daily_capacity = CHOKEPOINT_DAILY_CAPACITY.get(chokepoint_id, 40.0)
        baseline_queue = CHOKEPOINT_NORMAL_QUEUE.get(chokepoint_id, 25)

        # Baseline arrivals per day (equilibrium ~ 90% utilization)
        arrival_rate = daily_capacity * 0.92

        # Check if an active scenario shock impacts this chokepoint
        shock_mult_queue = 1.0
        shock_delay_days = 0.0
        if scenario_shock:
            target = scenario_shock.get("targetChokepoint")
            if target == chokepoint_id or not target:
                delay = float(scenario_shock.get("transitDelayDays", 0.0))
                shortfall = float(scenario_shock.get("shortfallMbbd", 0.0))
                shock_mult_queue = 1.0 + (delay / 10.0) + (shortfall / 10.0)
                shock_delay_days = delay

        current_q = cp.vesselQueueCount
        current_w = cp.avgWaitTimeHours

        # If scenario shock is applied, bump initial queue
        if shock_mult_queue > 1.0:
            current_q = int(current_q * shock_mult_queue)
            current_w = current_w + shock_delay_days * 18.0

        forecast_series: List[Dict[str, Any]] = []
        today = datetime.now(timezone.utc)

        # Simulating day-by-day queue evolution using autoregressive drift
        # Q_{t+1} = 0.85 * Q_t + 0.15 * Baseline + Shock + Noise
        sim_q = float(current_q)
        sigma_base = 2.5

        for day in range(1, horizon_days + 1):
            date_str = (today + timedelta(days=day)).strftime("%Y-%m-%d")

            # Day of week seasonality (midweek peaks)
            weekday_mult = 1.0 + 0.06 * math.sin((day % 7) * (2 * math.pi / 7))

            # Queue step
            inflow = arrival_rate * weekday_mult * (1.0 + (shock_mult_queue - 1.0) * 0.5)
            # Service capacity degrades under critical risk
            effective_capacity = daily_capacity * (0.65 if cp.riskLevel == "critical" else 0.88 if cp.riskLevel == "elevated" else 1.0)
            
            queue_drift = (inflow - effective_capacity) * 0.4
            sim_q = max(4.0, sim_q * 0.88 + (baseline_queue * 0.12) + queue_drift)
            int_q = int(round(sim_q))

            # Mean wait time hours
            expected_wait = max(1.5, (sim_q / max(1.0, effective_capacity)) * 24.0)

            # 90% confidence intervals expand with horizon: sqrt(day)
            uncertainty = sigma_base * math.sqrt(day)
            z_90 = 1.645
            lower_ci = max(0.5, round(expected_wait - z_90 * uncertainty, 1))
            upper_ci = round(expected_wait + z_90 * uncertainty, 1)

            # Calibrated logistic disruption probability
            pressure_ratio = sim_q / float(baseline_queue)
            p_logit = 1.0 / (1.0 + math.exp(-2.2 * (pressure_ratio - 1.35)))
            # If chokepoint is already critical, raise floor
            if cp.riskLevel == "critical":
                p_logit = max(0.85, p_logit)
            elif cp.riskLevel == "elevated":
                p_logit = max(0.45, p_logit)

            forecast_series.append({
                "day": day,
                "date": date_str,
                "predictedQueue": int_q,
                "predictedWaitHours": round(expected_wait, 1),
                "lowerConfidenceHours": lower_ci,
                "upperConfidenceHours": upper_ci,
                "disruptionProbability": round(min(0.99, max(0.01, p_logit)), 2),
            })

        # Overall chokepoint metrics over the horizon
        avg_future_prob = round(sum(f["disruptionProbability"] for f in forecast_series) / len(forecast_series), 2)
        peak_delay_days = round(max(f["predictedWaitHours"] for f in forecast_series) / 24.0, 1)
        volume_at_risk = round(cp.dailyThroughputMbbd * avg_future_prob, 2)

        reroute_info = REROUTE_ALTERNATIVES.get(chokepoint_id, {})

        return {
            "chokepointId": chokepoint_id,
            "chokepointName": cp.name,
            "horizonDays": horizon_days,
            "currentQueue": cp.vesselQueueCount,
            "currentWaitHours": cp.avgWaitTimeHours,
            "disruptionProbability": avg_future_prob,
            "predictedTransitDelayDays": peak_delay_days,
            "throughputAtRiskMbbd": volume_at_risk,
            "forecastSeries": forecast_series,
            "alternativeRoute": reroute_info.get("alternativeRoute"),
            "rerouteDelayDays": reroute_info.get("rerouteDelayDays"),
            "rerouteDescription": reroute_info.get("description"),
            "generatedAt": today.isoformat(),
        }

    def forecast_all(
        self,
        horizon_days: int = 7,
        scenario_shock: Optional[Dict[str, Any]] = None,
    ) -> List[Dict[str, Any]]:
        """Forecasts all 5 monitored maritime chokepoints."""
        all_cps = chokepoint_service.get_all()
        return [
            self.forecast(cp.id, horizon_days=horizon_days, scenario_shock=scenario_shock)
            for cp in all_cps
        ]

    def predict_reroute_impact(
        self,
        chokepoint_id: str,
        cargo_volume_kbbl: float = 2000.0,
    ) -> Dict[str, Any]:
        """
        Calculates fuel and time trade-off for rerouting around a chokepoint.
        """
        reroute = REROUTE_ALTERNATIVES.get(chokepoint_id)
        if not reroute:
            return {"error": f"No alternative corridor defined for '{chokepoint_id}'"}

        delay_days = float(reroute.get("rerouteDelayDays", 10.0))
        cost_per_bbl = float(reroute.get("additionalCostUsdPerBbl", 3.0))
        total_additional_cost = round((cargo_volume_kbbl * 1000.0) * cost_per_bbl, 0)
        # Heavy fuel oil / VLSFO consumption ~ 65 tonnes/day @ $620/tonne for VLCC
        bunker_fuel_cost = round(delay_days * 65.0 * 620.0, 0)

        return {
            "chokepointId": chokepoint_id,
            "alternativeRoute": reroute["alternativeRoute"],
            "additionalTransitDays": delay_days,
            "additionalVoyageCostUsd": total_additional_cost,
            "estimatedBunkerFuelUsd": bunker_fuel_cost,
            "costImpactPerBarrel": cost_per_bbl,
            "recommendation": (
                f"For cargoes > 1,500 kbbl facing wait times > 48h at {chokepoint_id.title()}, "
                f"rerouting via {reroute['alternativeRoute']} is commercially viable."
            ),
        }


disruption_forecaster = DisruptionForecaster()
