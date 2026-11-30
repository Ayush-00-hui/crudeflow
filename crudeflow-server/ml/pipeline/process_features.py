"""
CrudeFlow ML Data Pipeline — Feature Engineering & ETL Layer
Processes raw AIS telemetry, chokepoint passages, and market signals into
engineered feature matrices in data/processed/.
"""

import json
import sys
from pathlib import Path
import numpy as np

BASE_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BASE_DIR))

# Re-use maritime geometry from anomaly_detector
from ml.anomaly_detector import (
    FLAG_RISK_RATINGS,
    RATED_MAX_SPEED,
    min_distance_to_corridor,
)
RAW_DATA_DIR = BASE_DIR / "data" / "raw"
PROCESSED_DATA_DIR = BASE_DIR / "data" / "processed"


def ensure_dirs():
    PROCESSED_DATA_DIR.mkdir(parents=True, exist_ok=True)


def process_ais_features() -> list:
    """
    Transforms raw AIS transponder pings into numerical feature vectors
    ready for IsolationForest training and anomaly classification.
    """
    raw_path = RAW_DATA_DIR / "ais_telemetry_raw.json"
    if not raw_path.exists():
        raise FileNotFoundError(f"Raw file {raw_path} not found. Run ingest_raw_data.py first.")

    with open(raw_path, "r", encoding="utf-8") as f:
        raw_records = json.load(f)

    processed = []
    for r in raw_records:
        speed = float(r["speed_over_ground_kn"])
        v_type = r["vessel_type"]
        rated_max = RATED_MAX_SPEED.get(v_type, 16.5)
        speed_ratio = round(speed / max(1.0, rated_max), 3)
        excess_speed = round(max(0.0, speed - rated_max), 2)

        lat = float(r["latitude"])
        lon = float(r["longitude"])
        route_id = r["assigned_route"]
        corridor_dist = round(min_distance_to_corridor(lat, lon, route_id), 1)

        flag = r["flag"]
        flag_risk = FLAG_RISK_RATINGS.get(flag, 0.40)

        cargo_vol = float(r["cargo_volume_kbbl"])
        cargo_density = round(min(2.0, max(0.5, cargo_vol / 1500.0)), 2)

        transponder_gap = float(r.get("transponder_gap_hours", 0.0))
        sts_loiter = 1.0 if (speed < 1.5 and transponder_gap > 4.0) else 0.0

        # Ground truth label for validation: 1 for anomaly, 0 for normal
        is_synthetic_anom = r.get("synthetic_profile", "normal") != "normal"

        feat_vector = [
            speed,
            speed_ratio,
            excess_speed,
            corridor_dist,
            transponder_gap,
            sts_loiter,
            flag_risk,
            cargo_density,
        ]

        processed.append({
            "imo": r["imo"],
            "vessel_name": r["vessel_name"],
            "vessel_type": v_type,
            "feature_vector": feat_vector,
            "speed_kn": speed,
            "speed_ratio": speed_ratio,
            "excess_speed_kn": excess_speed,
            "corridor_dist_nm": corridor_dist,
            "transponder_gap_hours": transponder_gap,
            "sts_loitering_score": sts_loiter,
            "flag_risk_weight": flag_risk,
            "cargo_density": cargo_density,
            "profile": r.get("synthetic_profile", "normal"),
            "ground_truth_label": 1 if is_synthetic_anom else 0,
        })

    return processed


def process_chokepoint_features() -> list:
    """
    Transforms raw chokepoint transit queues into pressure and delay indicators.
    """
    raw_path = RAW_DATA_DIR / "chokepoint_transits_raw.json"
    with open(raw_path, "r", encoding="utf-8") as f:
        raw_records = json.load(f)

    processed = []
    # Baseline normal queues
    baselines = {"hormuz": 30, "malacca": 22, "bab-el-mandeb": 14, "suez": 20, "bosporus": 24}

    for r in raw_records:
        cp_id = r["chokepoint_id"]
        base_q = baselines.get(cp_id, 25)
        curr_q = r["vessels_in_queue"]
        wait_h = r["avg_wait_time_hours"]
        tp = r["daily_throughput_mbbd"]

        queue_pressure = round(curr_q / base_q, 2)
        # Disruption label: 1 if queue pressure > 1.4 or wait time > 1.5x normal
        is_disrupted = queue_pressure > 1.4 or r["incident_reported"]

        processed.append({
            "transit_date": r["transit_date"],
            "chokepoint_id": cp_id,
            "chokepoint_name": r["chokepoint_name"],
            "vessels_in_queue": curr_q,
            "queue_pressure_ratio": queue_pressure,
            "avg_wait_time_hours": wait_h,
            "daily_throughput_mbbd": tp,
            "is_disrupted": 1 if is_disrupted else 0,
            "incident_reported": r["incident_reported"],
        })

    return processed


def process_global_risk_features() -> list:
    """
    Transforms commodity price swings and geopolitical alerts into 5-pillar composite records.
    """
    comm_path = RAW_DATA_DIR / "commodities_timeseries_raw.json"
    with open(comm_path, "r", encoding="utf-8") as f:
        comm_records = json.load(f)

    processed = []
    for c in comm_records:
        # Construct historical normalized risk indices
        brent = c["brent_usd_bbl"]
        bdti = c["bdti_index_points"]

        geo_pillar = round(min(100.0, 45.0 + (brent - 75.0) * 1.2), 1)
        cp_pillar = round(min(100.0, 40.0 + (bdti - 900.0) * 0.08), 1)
        sup_pillar = round(min(100.0, 35.0 + (85.0 - brent) * 0.5), 1)
        dem_pillar = round(min(100.0, 30.0 + (brent / 80.0) * 10.0), 1)
        wth_pillar = 25.0

        composite = round(
            geo_pillar * 0.28 + cp_pillar * 0.26 + sup_pillar * 0.20 + dem_pillar * 0.14 + wth_pillar * 0.12,
            1
        )

        processed.append({
            "date": c["date"],
            "brent_usd": brent,
            "bdti_points": bdti,
            "pillars": {
                "geopolitical": geo_pillar,
                "chokepoint": cp_pillar,
                "supply": sup_pillar,
                "demand": dem_pillar,
                "weather": wth_pillar,
            },
            "composite_risk_score": composite,
        })

    return processed


def run_processing():
    ensure_dirs()
    print("Processing Raw Data into data/processed/...")

    # 1. Process AIS Features
    ais_proc = process_ais_features()
    ais_out = PROCESSED_DATA_DIR / "ais_features_processed.json"
    with open(ais_out, "w", encoding="utf-8") as f:
        json.dump(ais_proc, f, indent=2)
    print(f"✓ Engineered {len(ais_proc)} vessel feature vectors to {ais_out.name}")

    # 2. Process Chokepoint Transit Features
    cp_proc = process_chokepoint_features()
    cp_out = PROCESSED_DATA_DIR / "chokepoint_forecast_features.json"
    with open(cp_out, "w", encoding="utf-8") as f:
        json.dump(cp_proc, f, indent=2)
    print(f"✓ Engineered {len(cp_proc)} transit queuing records to {cp_out.name}")

    # 3. Process Global Risk Time Series
    risk_proc = process_global_risk_features()
    risk_out = PROCESSED_DATA_DIR / "global_risk_timeseries.json"
    with open(risk_out, "w", encoding="utf-8") as f:
        json.dump(risk_proc, f, indent=2)
    print(f"✓ Engineered {len(risk_proc)} historical risk time-series points to {risk_out.name}")

    # 4. Assembled Combined Training Dataset
    train_out = PROCESSED_DATA_DIR / "training_dataset.json"
    training_data = {
        "metadata": {
            "created_at": "2026-11-23T15:26:00Z",
            "ais_sample_count": len(ais_proc),
            "chokepoint_sample_count": len(cp_proc),
            "risk_timeseries_count": len(risk_proc),
            "feature_names": [
                "speed_kn",
                "speed_ratio",
                "excess_speed_kn",
                "corridor_dist_nm",
                "transponder_gap_hours",
                "sts_loitering_score",
                "flag_risk_weight",
                "cargo_density",
            ],
        },
        "ais_features": ais_proc,
        "chokepoint_features": cp_proc,
    }
    with open(train_out, "w", encoding="utf-8") as f:
        json.dump(training_data, f, indent=2)
    print(f"✓ Created unified ML training bundle: {train_out.name}")

    print("Data Processing & Feature Engineering Complete.\n")


if __name__ == "__main__":
    run_processing()
