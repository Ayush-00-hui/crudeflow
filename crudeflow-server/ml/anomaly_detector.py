"""
CrudeFlow ML — AIS Spoofing & Dark Fleet Anomaly Detector
Hybrid unsupervised IsolationForest + heuristic maritime kinematic validation.
"""

from __future__ import annotations

import math
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple, Union

import joblib
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

from models.vessel import AISFlag, Vessel

SAVED_MODELS_DIR = Path(__file__).resolve().parent / "saved_models"
SAVED_MODEL_PATH = SAVED_MODELS_DIR / "isolation_forest.joblib"
SAVED_SCALER_PATH = SAVED_MODELS_DIR / "scaler.joblib"
SAVED_METADATA_PATH = SAVED_MODELS_DIR / "pipeline_metadata.json"

# ---------------------------------------------------------------------------
# Maritime Corridors & Waypoints for Route Deviation Calculation
# Coordinates in [lon, lat] pairs matching shipping lanes
# ---------------------------------------------------------------------------
CORRIDOR_WAYPOINTS: Dict[str, List[Tuple[float, float]]] = {
    "persian-gulf-europe": [
        (56.3, 24.5), (43.5, 12.6), (32.5, 29.9), (25.0, 33.0),
        (14.0, 38.0), (5.0, 43.0), (-5.0, 36.0), (-10.0, 50.0),
    ],
    "persian-gulf-asia": [
        (56.3, 24.5), (65.0, 18.0), (72.0, 10.0), (80.0, 7.0),
        (95.0, 5.0), (103.8, 1.3), (110.0, 5.0), (121.5, 25.0), (130.0, 34.5),
    ],
    "west-africa-asia": [
        (3.4, 6.5), (0.0, -10.0), (15.0, -20.0), (40.0, -30.0),
        (55.0, -20.0), (75.0, -10.0), (95.0, 5.0), (103.8, 1.3), (115.0, 20.0),
    ],
    "us-gulf-europe": [
        (-90.0, 29.0), (-80.0, 25.0), (-65.0, 32.0), (-40.0, 40.0),
        (-15.0, 48.0), (-5.0, 48.0), (3.0, 51.5),
    ],
    "russia-europe": [
        (29.5, 60.0), (20.0, 57.0), (12.0, 55.0), (5.0, 54.0), (3.0, 51.5),
    ],
    "persian-gulf-cape": [
        (56.3, 24.5), (65.0, 18.0), (55.0, -20.0), (25.0, -35.0),
        (15.0, -32.0), (0.0, -20.0), (-10.0, 10.0), (-10.0, 36.0), (-5.0, 44.0),
    ],
    "caspian-black-sea": [
        (37.0, 45.0), (29.0, 41.0), (26.0, 39.0), (25.0, 36.0),
        (18.0, 38.0), (12.0, 38.0),
    ],
}

RATED_MAX_SPEED: Dict[str, float] = {
    "VLCC": 16.5,
    "Suezmax": 16.0,
    "Aframax": 15.5,
    "MR": 15.0,
}

RATED_CRUISING_SPEED: Dict[str, float] = {
    "VLCC": 14.0,
    "Suezmax": 13.5,
    "Aframax": 12.8,
    "MR": 12.5,
}

FLAG_RISK_RATINGS: Dict[str, float] = {
    "Russia": 0.85,
    "Iran": 0.90,
    "Panama": 0.65,
    "Liberia": 0.45,
    "Marshall Islands": 0.35,
    "Malta": 0.40,
    "Cyprus": 0.35,
    "Singapore": 0.15,
    "Norway": 0.10,
    "Greece": 0.20,
    "USA": 0.10,
    "UAE": 0.25,
    "China": 0.30,
    "Turkey": 0.35,
    "Bahamas": 0.25,
    "Bermuda": 0.20,
    "Nigeria": 0.45,
    "Ghana": 0.35,
    "Kuwait": 0.20,
    "India": 0.25,
    "Malaysia": 0.20,
}


def haversine_distance_nm(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Computes great-circle distance in nautical miles between two coordinates."""
    r_nm = 3440.065  # Earth radius in nautical miles
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = (
        math.sin(dphi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a)))
    return r_nm * c


def min_distance_to_corridor(lat: float, lon: float, route_id: str) -> float:
    """Finds the minimum distance in nautical miles to the corridor polyline."""
    waypoints = CORRIDOR_WAYPOINTS.get(route_id)
    if not waypoints or len(waypoints) < 2:
        return 0.0

    min_dist = float("inf")
    for i in range(len(waypoints) - 1):
        wlon1, wlat1 = waypoints[i]
        wlon2, wlat2 = waypoints[i + 1]

        # Sample 5 interpolation points along each segment
        for step in range(6):
            t = step / 5.0
            interp_lat = wlat1 + t * (wlat2 - wlat1)
            interp_lon = wlon1 + t * (wlon2 - wlon1)
            d = haversine_distance_nm(lat, lon, interp_lat, interp_lon)
            if d < min_dist:
                min_dist = d

    return min_dist


class AnomalyDetector:
    """
    ML Anomaly Detector for Maritime Energy Intelligence.
    Detects AIS spoofing, dark fleet transit, speed anomalies, and corridor deviations.
    """

    def __init__(self) -> None:
        self.model: Optional[IsolationForest] = None
        self.scaler: Optional[StandardScaler] = None
        self.optimal_threshold: float = 0.0
        self._is_trained = False
        self._init_and_train_model()

    def _init_and_train_model(self) -> None:
        """
        Loads pre-trained production model, scaler, and calibrated threshold from saved_models/,
        or trains IsolationForest on baseline normal maritime kinematics + synthetic anomalies.
        Features: [speed_kn, speed_ratio, excess_speed_kn, corridor_dist_nm, transponder_gap_hours, sts_loitering_score, flag_risk_weight, cargo_density]
        """
        if SAVED_MODEL_PATH.exists() and SAVED_SCALER_PATH.exists():
            try:
                self.model = joblib.load(SAVED_MODEL_PATH)
                self.scaler = joblib.load(SAVED_SCALER_PATH)
                if SAVED_METADATA_PATH.exists():
                    with open(SAVED_METADATA_PATH, "r", encoding="utf-8") as f:
                        meta = json.load(f)
                        self.optimal_threshold = float(meta.get("anomaly_detector", {}).get("optimal_threshold", 0.0))
                self._is_trained = True
                return
            except Exception:
                pass

        rng = np.random.default_rng(42)

        # 1. Normal traffic features (n=300)
        n_normal = 300
        normal_speed = rng.normal(loc=13.5, scale=1.2, size=n_normal).clip(10.0, 16.5)
        normal_ratio = normal_speed / 14.5
        normal_excess = np.zeros(n_normal)
        normal_dist = rng.exponential(scale=18.0, size=n_normal).clip(0.0, 65.0)
        normal_gap = np.zeros(n_normal)
        normal_sts = np.zeros(n_normal)
        normal_flag_risk = rng.beta(a=1.5, b=4.0, size=n_normal).clip(0.05, 0.5)
        normal_cargo_density = rng.normal(loc=1.0, scale=0.1, size=n_normal).clip(0.7, 1.3)

        x_normal = np.column_stack([
            normal_speed,
            normal_ratio,
            normal_excess,
            normal_dist,
            normal_gap,
            normal_sts,
            normal_flag_risk,
            normal_cargo_density,
        ])

        # 2. Anomalous traffic features (n=50): spoofing, loitering, dark transit
        n_anom = 50
        anom_speed = np.concatenate([
            rng.uniform(19.0, 26.0, size=25),  # impossible speed
            rng.uniform(0.1, 1.5, size=25),    # open-ocean loitering / STS
        ])
        anom_ratio = anom_speed / 14.5
        anom_excess = np.maximum(0.0, anom_speed - 16.5)
        anom_dist = rng.uniform(75.0, 350.0, size=n_anom)  # deep deviation
        anom_gap = np.concatenate([
            np.zeros(25),
            rng.uniform(6.0, 24.0, size=25),   # transponder blackout
        ])
        anom_sts = np.where((anom_speed < 1.5) & (anom_gap > 4.0), 1.0, 0.0)
        anom_flag_risk = rng.uniform(0.65, 0.95, size=n_anom)  # dark fleet flag
        anom_cargo_density = rng.uniform(0.2, 1.8, size=n_anom)

        x_anom = np.column_stack([
            anom_speed,
            anom_ratio,
            anom_excess,
            anom_dist,
            anom_gap,
            anom_sts,
            anom_flag_risk,
            anom_cargo_density,
        ])

        x_train = np.vstack([x_normal, x_anom])
        self.scaler = StandardScaler()
        x_scaled = self.scaler.fit_transform(x_train)

        self.model = IsolationForest(
            n_estimators=100,
            contamination=0.14,
            random_state=42,
            bootstrap=False,
            n_jobs=1,
        )
        self.model.fit(x_scaled)
        self.optimal_threshold = 0.0
        self._is_trained = True

    def _extract_features(self, v: Union[Vessel, dict]) -> Tuple[np.ndarray, Dict[str, Any]]:
        """Extracts numerical features and operational context from vessel data."""
        if isinstance(v, Vessel):
            imo = v.imo
            name = v.name
            v_type = v.type
            flag = v.flag
            cargo_grade = v.cargoGrade
            cargo_vol = v.cargoVolume
            origin = v.originCountry
            dest = v.destinationCountry
            lat = v.lat
            lon = v.lon
            speed = v.speed
            heading = v.heading
            route_id = v.routeId
            existing_flags = [f.model_dump() if hasattr(f, "model_dump") else f for f in v.aisFlags]
            transponder_gap = 0.0
        else:
            imo = v.get("imo", "UNKNOWN")
            name = v.get("name", "Unknown Vessel")
            v_type = v.get("type", "VLCC")
            flag = v.get("flag", "Unknown")
            cargo_grade = v.get("cargoGrade", "Crude")
            cargo_vol = float(v.get("cargoVolume", 1500.0))
            origin = v.get("originCountry", "")
            dest = v.get("destinationCountry", "")
            lat = float(v.get("lat", 0.0))
            lon = float(v.get("lon", 0.0))
            speed = float(v.get("speed", 13.0))
            heading = float(v.get("heading", 0.0))
            route_id = v.get("routeId", "persian-gulf-asia")
            existing_flags = v.get("aisFlags", [])
            transponder_gap = float(v.get("transponder_gap_hours", 0.0))

        # Infer transponder gap if existing flags indicate dark activity / transponder blackout
        if transponder_gap == 0.0:
            for ef in existing_flags:
                ef_type = ef.get("type") if isinstance(ef, dict) else getattr(ef, "type", "")
                if ef_type in ("dark_activity", "spoofing"):
                    transponder_gap = 12.0
                    break

        rated_max = RATED_MAX_SPEED.get(v_type, 16.5)
        speed_ratio = round(speed / max(1.0, rated_max), 3)
        excess_speed = round(max(0.0, speed - rated_max), 2)
        corridor_dist = round(min_distance_to_corridor(lat, lon, route_id), 1)
        flag_risk = FLAG_RISK_RATINGS.get(flag, 0.40)
        cargo_density = round(min(2.0, max(0.5, cargo_vol / 1500.0)), 2)
        sts_loiter = 1.0 if (speed < 1.5 and (transponder_gap > 4.0 or corridor_dist > 50.0)) else 0.0

        feat_vector = np.array([[
            speed,
            speed_ratio,
            excess_speed,
            corridor_dist,
            transponder_gap,
            sts_loiter,
            flag_risk,
            cargo_density,
        ]])
        context = {
            "imo": imo,
            "name": name,
            "type": v_type,
            "flag": flag,
            "cargoGrade": cargo_grade,
            "cargoVolume": cargo_vol,
            "originCountry": origin,
            "destinationCountry": dest,
            "lat": lat,
            "lon": lon,
            "speed": speed,
            "heading": heading,
            "routeId": route_id,
            "corridorDistanceNm": round(corridor_dist, 1),
            "flagRisk": flag_risk,
            "transponderGapHours": transponder_gap,
            "existingFlags": existing_flags,
        }
        return feat_vector, context

    def detect(self, vessel_data: Union[Vessel, dict]) -> Dict[str, Any]:
        """
        Runs full ML inference and kinematic rule evaluation on a single vessel.
        Returns detected anomalies, confidence scores, and recommendations.
        """
        feat_vector, ctx = self._extract_features(vessel_data)
        raw_score = 0.0
        is_ml_outlier = False
        if self.model is not None and self._is_trained:
            x_eval = self.scaler.transform(feat_vector) if self.scaler is not None else feat_vector
            raw_score = float(-self.model.decision_function(x_eval)[0])
            is_ml_outlier = raw_score >= self.optimal_threshold

        return self._evaluate_context(ctx, raw_score, is_ml_outlier)

    def _evaluate_context(
        self, ctx: Dict[str, Any], raw_score: float, is_ml_outlier: bool
    ) -> Dict[str, Any]:
        imo = ctx["imo"]
        name = ctx["name"]
        speed = ctx["speed"]
        v_type = ctx["type"]
        corridor_dist = ctx["corridorDistanceNm"]
        flag = ctx["flag"]
        dest = ctx["destinationCountry"]
        origin = ctx["originCountry"]

        anomalies: List[Dict[str, Any]] = []

        # -------------------------------------------------------------------
        # Rule 1: AIS Spoofing / Impossible Kinematics
        # -------------------------------------------------------------------
        rated_max = RATED_MAX_SPEED.get(v_type, 16.5)
        if speed > rated_max + 2.5:
            conf = min(0.99, 0.85 + (speed - rated_max) * 0.03)
            anomalies.append({
                "type": "spoofing",
                "severity": "critical",
                "description": (
                    f"Kinematic impossibility: reported speed {speed:.1f} kn exceeds "
                    f"rated hull speed ({rated_max} kn) for {v_type}. GNSS teleportation suspected."
                ),
                "confidence": round(conf, 2),
                "recommendation": "Cross-reference AIS with satellite radar (SAR) track and UKMTO registry.",
            })

        # Preserve existing ground-truth spoofing flags if vessel has them
        for ef in ctx["existingFlags"]:
            ef_type = ef.get("type") if isinstance(ef, dict) else getattr(ef, "type", "")
            if ef_type == "spoofing" and not any(a["type"] == "spoofing" for a in anomalies):
                desc = ef.get("description") if isinstance(ef, dict) else getattr(ef, "description", "")
                conf = ef.get("confidence") if isinstance(ef, dict) else getattr(ef, "confidence", 0.85)
                anomalies.append({
                    "type": "spoofing",
                    "severity": "critical",
                    "description": desc or "AIS GPS coordinates conflict with satellite radar track.",
                    "confidence": round(float(conf), 2),
                    "recommendation": "Tag vessel for Port State Control inspection upon arrival.",
                })

        # -------------------------------------------------------------------
        # Rule 2: Dark Activity / Sanctions Evasion
        # -------------------------------------------------------------------
        sanctioned_origins = ["Russia", "Iran", "Syria", "Venezuela"]
        is_sanctioned_trade = origin in sanctioned_origins or "Urals" in ctx["cargoGrade"] or "Iran" in ctx["cargoGrade"]
        is_convenience_flag = flag in ["Panama", "Liberia", "Gabon", "Cameroon", "Cook Islands"]

        if is_sanctioned_trade and (dest == "Unknown" or is_convenience_flag):
            conf = 0.92 if is_ml_outlier else 0.82
            anomalies.append({
                "type": "dark_activity",
                "severity": "critical" if origin == "Iran" or dest == "Unknown" else "warning",
                "description": (
                    f"Shadow fleet indicator: vessel carrying {ctx['cargoGrade']} under {flag} flag "
                    f"with destination '{dest}'. High probability of illicit ship-to-ship transfer."
                ),
                "confidence": round(conf, 2),
                "recommendation": "Report vessel to maritime sanction compliance enforcement unit.",
            })

        # Open-ocean loitering (speed < 1.0 kn far from port)
        if speed < 1.0 and corridor_dist > 50.0 and not any(a["type"] == "dark_activity" for a in anomalies):
            anomalies.append({
                "type": "dark_activity",
                "severity": "warning",
                "description": (
                    f"Suspected STS loitering: vessel stationary ({speed:.1f} kn) at open sea "
                    f"({corridor_dist:.0f}nm from main shipping lane)."
                ),
                "confidence": 0.78,
                "recommendation": "Monitor optical satellite imagery for alongside STS tanker pairings.",
            })

        # Preserve existing ground-truth dark_activity flags
        for ef in ctx["existingFlags"]:
            ef_type = ef.get("type") if isinstance(ef, dict) else getattr(ef, "type", "")
            if ef_type == "dark_activity" and not any(a["type"] == "dark_activity" for a in anomalies):
                desc = ef.get("description") if isinstance(ef, dict) else getattr(ef, "description", "")
                conf = ef.get("confidence") if isinstance(ef, dict) else getattr(ef, "confidence", 0.88)
                anomalies.append({
                    "type": "dark_activity",
                    "severity": "warning",
                    "description": desc,
                    "confidence": round(float(conf), 2),
                    "recommendation": "Cross-check with OFAC / EU maritime price cap watchlist.",
                })

        # -------------------------------------------------------------------
        # Rule 3: Corridor Route Deviation
        # -------------------------------------------------------------------
        if corridor_dist > 75.0 and not any(a["type"] == "route_deviation" for a in anomalies):
            conf = min(0.98, 0.75 + (corridor_dist - 75.0) / 200.0)
            anomalies.append({
                "type": "route_deviation",
                "severity": "critical" if corridor_dist > 150.0 else "warning",
                "description": (
                    f"Route divergence: vessel tracking {corridor_dist:.0f}nm outside chartered "
                    f"corridor '{ctx['routeId']}'."
                ),
                "confidence": round(conf, 2),
                "recommendation": "Issue navigational advisory and verify route diversion justification.",
            })

        for ef in ctx["existingFlags"]:
            ef_type = ef.get("type") if isinstance(ef, dict) else getattr(ef, "type", "")
            if ef_type == "route_deviation" and not any(a["type"] == "route_deviation" for a in anomalies):
                desc = ef.get("description") if isinstance(ef, dict) else getattr(ef, "description", "")
                conf = ef.get("confidence") if isinstance(ef, dict) else getattr(ef, "confidence", 0.90)
                anomalies.append({
                    "type": "route_deviation",
                    "severity": "warning",
                    "description": desc,
                    "confidence": round(float(conf), 2),
                    "recommendation": "Verify route clearance with vessel charterer.",
                })

        # -------------------------------------------------------------------
        # Rule 4: Speed Anomaly
        # -------------------------------------------------------------------
        rated_cruising = RATED_CRUISING_SPEED.get(v_type, 13.5)
        if 1.0 < speed < rated_cruising * 0.65 and corridor_dist < 40.0:
            if not any(a["type"] == "speed_anomaly" for a in anomalies):
                anomalies.append({
                    "type": "speed_anomaly",
                    "severity": "info",
                    "description": (
                        f"Sub-cruising speed detected: {speed:.1f} kn is {(1.0 - speed/rated_cruising)*100:.0f}% "
                        f"below optimal cruising speed ({rated_cruising} kn). Potential engine throttling or chokepoint queue."
                    ),
                    "confidence": 0.81,
                    "recommendation": "Check inbound chokepoint convoy schedule.",
                })

        for ef in ctx["existingFlags"]:
            ef_type = ef.get("type") if isinstance(ef, dict) else getattr(ef, "type", "")
            if ef_type == "speed_anomaly" and not any(a["type"] == "speed_anomaly" for a in anomalies):
                desc = ef.get("description") if isinstance(ef, dict) else getattr(ef, "description", "")
                conf = ef.get("confidence") if isinstance(ef, dict) else getattr(ef, "confidence", 0.80)
                anomalies.append({
                    "type": "speed_anomaly",
                    "severity": "info",
                    "description": desc,
                    "confidence": round(float(conf), 2),
                    "recommendation": "Monitor transit ETA variance.",
                })

        # Determine overall vessel risk assessment
        has_critical = any(a.get("severity") == "critical" for a in anomalies)
        has_warning = any(a.get("severity") == "warning" for a in anomalies)
        risk_level = "critical" if has_critical else "elevated" if (has_warning or len(anomalies) > 0) else "normal"

        # Anomaly score normalized between 0.0 (clean) and 100.0 (extreme threat)
        # raw_score is continuous anomaly score (-decision_function):
        # higher = more anomalous; >= self.optimal_threshold indicates outlier
        ml_threat = max(0.0, min(100.0, (raw_score - self.optimal_threshold + 0.12) * 220.0))
        rule_threat = len(anomalies) * 28.0 + (30.0 if has_critical else 10.0 if has_warning else 0.0)
        composite_score = round(min(100.0, max(ml_threat * 0.4 + rule_threat * 0.6, 5.0 if anomalies else 0.0)), 1)

        return {
            "imo": imo,
            "vesselName": name,
            "riskLevel": risk_level,
            "anomalyScore": composite_score,
            "isOutlier": is_ml_outlier or len(anomalies) > 0,
            "isolationForestRawScore": round(raw_score, 4),
            "anomaliesCount": len(anomalies),
            "anomalies": anomalies,
            "corridorDistanceNm": corridor_dist,
            "evaluatedAt": datetime.now(timezone.utc).isoformat(),
        }

    def batch_detect(self, vessels: List[Union[Vessel, dict]]) -> List[Dict[str, Any]]:
        """Batch detects anomalies across fleet with vectorized ML prediction."""
        if not vessels:
            return []

        extracted = [self._extract_features(v) for v in vessels]
        feat_matrix = np.vstack([e[0] for e in extracted])
        contexts = [e[1] for e in extracted]

        raw_scores = [0.0] * len(vessels)
        outlier_flags = [False] * len(vessels)

        if self.model is not None and self._is_trained:
            x_eval = self.scaler.transform(feat_matrix) if self.scaler is not None else feat_matrix
            decisions = self.model.decision_function(x_eval)
            raw_scores = (-decisions).tolist()
            outlier_flags = [s >= self.optimal_threshold for s in raw_scores]

        return [
            self._evaluate_context(ctx, float(score), bool(is_out))
            for ctx, score, is_out in zip(contexts, raw_scores, outlier_flags)
        ]

    def fleet_summary(self, vessels: List[Union[Vessel, dict]]) -> Dict[str, Any]:
        """Generates fleet-wide anomaly statistics."""
        results = self.batch_detect(vessels)
        flagged = [r for r in results if r["anomaliesCount"] > 0]

        counts_by_type: Dict[str, int] = {
            "spoofing": 0,
            "dark_activity": 0,
            "route_deviation": 0,
            "speed_anomaly": 0,
        }

        for r in results:
            for a in r["anomalies"]:
                t = a.get("type", "unknown")
                if t in counts_by_type:
                    counts_by_type[t] += 1

        total = len(vessels)
        rate = round((len(flagged) / max(1, total)) * 100.0, 1)

        high_risk = [
            v for v, r in zip(vessels, results)
            if r["riskLevel"] == "critical" or r["riskLevel"] == "elevated"
        ]

        return {
            "totalVessels": total,
            "flaggedVessels": len(flagged),
            "anomalyRatePct": rate,
            "anomaliesByType": counts_by_type,
            "highRiskVessels": high_risk,
            "detections": results,
            "generatedAt": datetime.now(timezone.utc).isoformat(),
        }


anomaly_detector = AnomalyDetector()
