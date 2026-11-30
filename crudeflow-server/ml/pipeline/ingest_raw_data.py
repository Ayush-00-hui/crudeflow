"""
CrudeFlow ML Data Pipeline — Raw Data Ingestion Layer
Ingests and structures raw maritime telemetry, AIS sensor streams, chokepoint transits,
commodity time-series, and geopolitical events into data/raw/.
"""

import json
import math
import os
import random
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BASE_DIR))
RAW_DATA_DIR = BASE_DIR / "data" / "raw"

from ml.anomaly_detector import CORRIDOR_WAYPOINTS


def ensure_dirs():
    RAW_DATA_DIR.mkdir(parents=True, exist_ok=True)


def generate_raw_ais_telemetry(n_records: int = 400) -> list:
    """
    Generates realistic raw AIS sensor pings across major crude tanker shipping routes.
    Includes normal commercial transits, dark-fleet transponders, spoofed coordinates,
    and speed outliers.
    """
    random.seed(42)
    vessel_types = ["VLCC", "Suezmax", "Aframax", "MR"]
    flags = [
        "Panama", "Liberia", "Marshall Islands", "Singapore", "Greece",
        "Norway", "USA", "Russia", "Iran", "China", "UAE", "Malta", "Cyprus"
    ]
    routes = [
        "persian-gulf-asia", "persian-gulf-europe", "west-africa-asia",
        "us-gulf-europe", "russia-europe", "persian-gulf-cape", "caspian-black-sea"
    ]
    cargo_grades = [
        "Arab Light", "Arab Heavy", "Basrah Light", "Bonny Light",
        "Urals", "WTI Midland", "Murban", "CPC Blend", "Sahara Blend"
    ]

    records = []
    now = datetime.now(timezone.utc)

    for i in range(n_records):
        imo = f"IMO9{random.randint(100000, 999999)}"
        mmsi = f"{random.randint(200000000, 799999999)}"
        v_type = random.choice(vessel_types)
        flag = random.choice(flags)
        cargo = random.choice(cargo_grades)
        cargo_kbbl = random.choice([2000, 1950, 1000, 950, 750, 650])
        route = random.choice(routes)

        # 10% chance of spoofing, 12% dark fleet, 8% speed anomaly, 70% normal
        profile_rand = random.random()
        if profile_rand < 0.10:
            profile = "spoofing"
            speed = round(random.uniform(20.0, 27.5), 1)  # physically impossible speed
            transponder_gap_hours = round(random.uniform(0.5, 4.0), 1)
            declared_dest = random.choice(["Unknown", "Armed Guard Onboard", "For Orders"])
        elif profile_rand < 0.22:
            profile = "dark_fleet"
            speed = round(random.uniform(0.2, 1.2), 1)  # loitering in open ocean
            transponder_gap_hours = round(random.uniform(6.0, 72.0), 1)
            flag = random.choice(["Russia", "Iran", "Panama", "Gabon", "Cameroon"])
            declared_dest = "Unknown (Transponder Off)"
        elif profile_rand < 0.30:
            profile = "route_divergence"
            speed = round(random.uniform(9.0, 13.0), 1)
            transponder_gap_hours = 0.0
            declared_dest = "Diverted Cape route"
        else:
            profile = "normal"
            speed = round(random.uniform(12.5, 15.5), 1)
            transponder_gap_hours = 0.0
            declared_dest = random.choice([
                "Chiba Refinery, Japan", "Rotterdam Europoort", "Ningbo Zhoushan, China",
                "Jamnagar, India", "Trieste, Italy", "Ulsan Complex, South Korea"
            ])

        wps = CORRIDOR_WAYPOINTS.get(route, [(56.3, 24.5), (65.0, 18.0)])
        seg_idx = random.randint(0, max(0, len(wps) - 2))
        wlon1, wlat1 = wps[seg_idx]
        wlon2, wlat2 = wps[seg_idx + 1] if seg_idx + 1 < len(wps) else wps[seg_idx]
        t = random.random()
        base_lon = wlon1 + t * (wlon2 - wlon1)
        base_lat = wlat1 + t * (wlat2 - wlat1)

        if profile == "route_divergence":
            lat = round(base_lat + random.choice([-1, 1]) * random.uniform(2.5, 4.5), 4)
            lon = round(base_lon + random.choice([-1, 1]) * random.uniform(2.5, 5.0), 4)
        elif profile == "dark_fleet":
            lat = round(base_lat + random.choice([-1, 1]) * random.uniform(1.2, 2.5), 4)
            lon = round(base_lon + random.choice([-1, 1]) * random.uniform(1.2, 2.5), 4)
        else:
            lat = round(base_lat + random.gauss(0, 0.12), 4)
            lon = round(base_lon + random.gauss(0, 0.12), 4)

        heading = round(random.uniform(0.0, 359.0), 1)
        draught = round(random.uniform(14.0, 22.0), 1)

        records.append({
            "raw_id": f"RAW-AIS-{i:05d}",
            "timestamp": (now - timedelta(minutes=random.randint(1, 1440))).isoformat(),
            "imo": imo,
            "mmsi": mmsi,
            "vessel_name": f"Tanker-{imo[-4:]}",
            "vessel_type": v_type,
            "flag": flag,
            "cargo_grade": cargo,
            "cargo_volume_kbbl": cargo_kbbl,
            "assigned_route": route,
            "latitude": lat,
            "longitude": lon,
            "speed_over_ground_kn": speed,
            "course_over_ground_deg": heading,
            "draught_m": draught,
            "transponder_gap_hours": transponder_gap_hours,
            "declared_destination": declared_dest,
            "nav_status": "Under way using engine" if speed > 1.0 else "Engaged in STS transfer / Moored",
            "synthetic_profile": profile,
        })

    return records


def generate_raw_chokepoint_transits(n_days: int = 90) -> list:
    """
    Generates 90-day historical daily transit logs for the 5 monitored chokepoints.
    """
    random.seed(101)
    chokepoints = [
        {"id": "hormuz", "name": "Strait of Hormuz", "base_q": 32, "base_w": 7.5, "mbbd": 21.0},
        {"id": "malacca", "name": "Strait of Malacca", "base_q": 22, "base_w": 3.0, "mbbd": 16.2},
        {"id": "bab-el-mandeb", "name": "Bab el-Mandeb", "base_q": 14, "base_w": 20.0, "mbbd": 6.2},
        {"id": "suez", "name": "Suez Canal", "base_q": 20, "base_w": 14.0, "mbbd": 4.8},
        {"id": "bosporus", "name": "Bosporus Strait", "base_q": 28, "base_w": 16.5, "mbbd": 3.1},
    ]

    records = []
    now = datetime.now(timezone.utc)

    for cp in chokepoints:
        for day in range(n_days, 0, -1):
            dt = now - timedelta(days=day)
            seasonality = 1.0 + 0.08 * math.sin(day * (2 * math.pi / 30))
            # Houthi crisis shock on Bab el-Mandeb
            crisis_mult = 1.6 if (cp["id"] == "bab-el-mandeb" and day < 60) else 1.0

            q_count = int(round(cp["base_q"] * seasonality * crisis_mult + random.gauss(0, 3)))
            q_count = max(5, q_count)
            wait_hours = round(max(1.0, (q_count / cp["base_q"]) * cp["base_w"] + random.gauss(0, 1.5)), 1)
            tp_mbbd = round(cp["mbbd"] * (1.0 / crisis_mult) + random.gauss(0, 0.4), 2)
            weather_code = random.choice(["CALM", "MODERATE", "ROUGH", "STORM_ALERT"])

            records.append({
                "transit_date": dt.strftime("%Y-%m-%d"),
                "chokepoint_id": cp["id"],
                "chokepoint_name": cp["name"],
                "vessels_in_queue": q_count,
                "avg_wait_time_hours": wait_hours,
                "daily_throughput_mbbd": tp_mbbd,
                "weather_state": weather_code,
                "incident_reported": crisis_mult > 1.2 or random.random() < 0.05,
            })

    return records


def generate_raw_commodity_timeseries(n_days: int = 90) -> list:
    """
    Generates 90-day daily OHLCV prices for Brent, WTI, Dubai, Henry Hub, and BDTI.
    """
    random.seed(202)
    now = datetime.now(timezone.utc)

    brent = 84.27
    wti = 81.54
    dubai = 82.90
    hh = 2.45
    bdti = 1142.0

    records = []
    for day in range(n_days, 0, -1):
        dt = now - timedelta(days=day)
        # Random walks with correlation
        shock = random.gauss(0, 0.012)
        brent = round(brent * (1.0 + shock), 2)
        wti = round(wti * (1.0 + shock + random.gauss(0, 0.004)), 2)
        dubai = round(dubai * (1.0 + shock * 0.95), 2)
        hh = round(max(1.20, hh * (1.0 + random.gauss(0, 0.02))), 3)
        bdti = round(max(600.0, bdti * (1.0 + shock * 1.8 + random.gauss(0, 0.015))), 1)

        records.append({
            "date": dt.strftime("%Y-%m-%d"),
            "brent_usd_bbl": brent,
            "wti_usd_bbl": wti,
            "dubai_usd_bbl": dubai,
            "henry_hub_usd_mmbtu": hh,
            "bdti_index_points": bdti,
            "brent_wti_spread": round(brent - wti, 2),
        })

    return records


def generate_raw_geopolitical_events() -> list:
    """
    Generates raw security logs and alerts from maritime authorities.
    """
    now = datetime.now(timezone.utc)
    events = [
        {
            "event_id": "GEO-2026-001",
            "date": (now - timedelta(days=1)).isoformat(),
            "region": "Red Sea / Gulf of Aden",
            "source": "UKMTO",
            "threat_category": "MISSILE_DRONE",
            "details": "Anti-ship missile strike targeted commercial tanker 28nm NE of Bab el-Mandeb.",
            "impact_rating": "CRITICAL",
        },
        {
            "event_id": "GEO-2026-002",
            "date": (now - timedelta(days=3)).isoformat(),
            "region": "Strait of Hormuz",
            "source": "US 5th Fleet",
            "threat_category": "NAVAL_EXERCISE",
            "details": "IRGC live-fire naval gunnery announced within 15nm of outbound tanker lane.",
            "impact_rating": "ELEVATED",
        },
        {
            "event_id": "GEO-2026-003",
            "date": (now - timedelta(days=5)).isoformat(),
            "region": "Baltic Sea (Gotland corridor)",
            "source": "HELCOM / EU Sanctions Taskforce",
            "threat_category": "DARK_FLEET",
            "details": "Cluster of 4 shadow fleet tankers detected executing unmonitored STS crude transfers.",
            "impact_rating": "WARNING",
        },
        {
            "event_id": "GEO-2026-004",
            "date": (now - timedelta(days=8)).isoformat(),
            "region": "Black Sea / Bosporus",
            "source": "DGMMA Turkey",
            "threat_category": "INSPECTION_DELAY",
            "details": "Enhanced P&I insurance documentation checks delaying Russian crude voyages.",
            "impact_rating": "MODERATE",
        },
    ]
    return events


def run_ingestion():
    ensure_dirs()
    print("Ingesting Raw Datasets into data/raw/...")

    # 1. AIS Telemetry
    ais_raw = generate_raw_ais_telemetry(450)
    ais_file = RAW_DATA_DIR / "ais_telemetry_raw.json"
    with open(ais_file, "w", encoding="utf-8") as f:
        json.dump(ais_raw, f, indent=2)
    print(f"✓ Saved {len(ais_raw)} raw AIS sensor pings to {ais_file.name}")

    # 2. Chokepoint Transits
    cp_raw = generate_raw_chokepoint_transits(90)
    cp_file = RAW_DATA_DIR / "chokepoint_transits_raw.json"
    with open(cp_file, "w", encoding="utf-8") as f:
        json.dump(cp_raw, f, indent=2)
    print(f"✓ Saved {len(cp_raw)} daily chokepoint transit records to {cp_file.name}")

    # 3. Commodity Prices
    comm_raw = generate_raw_commodity_timeseries(90)
    comm_file = RAW_DATA_DIR / "commodities_timeseries_raw.json"
    with open(comm_file, "w", encoding="utf-8") as f:
        json.dump(comm_raw, f, indent=2)
    print(f"✓ Saved {len(comm_raw)} daily commodity time-series points to {comm_file.name}")

    # 4. Geopolitical Events
    geo_raw = generate_raw_geopolitical_events()
    geo_file = RAW_DATA_DIR / "geopolitical_events_raw.json"
    with open(geo_file, "w", encoding="utf-8") as f:
        json.dump(geo_raw, f, indent=2)
    print(f"✓ Saved {len(geo_raw)} geopolitical intelligence logs to {geo_file.name}")

    print("Raw Data Ingestion Complete.\n")


if __name__ == "__main__":
    run_ingestion()
