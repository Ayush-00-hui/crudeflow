from __future__ import annotations
from datetime import datetime, timezone
from models.alert import Alert

_now = datetime.now(timezone.utc).isoformat()

MOCK_ALERTS: list[Alert] = [
    Alert(
        id="alert-001",
        timestamp=_now,
        severity="critical",
        category="AIS",
        title="Vessel Dark Zone Detected",
        body="VLCC DRAGON FORTUNE (IMO 9567890) has deactivated AIS transponder near Strait of Hormuz. Last position: 26.1°N 56.8°E. Potential sanctions evasion or hostile activity.",
        affectedChokepoints=["hormuz"],
        affectedVessels=["9567890"],
        confidence=0.94,
    ),
    Alert(
        id="alert-002",
        timestamp=_now,
        severity="critical",
        category="GEOPOLITICAL",
        title="Houthi Anti-Ship Missile Incident",
        body="UKMTO reports missile splashdown 15nm SW of Mokha, Yemen. Bab el-Mandeb southbound corridor transit suspended for commercial tankers pending security assessment.",
        affectedChokepoints=["bab-el-mandeb"],
        affectedVessels=["9412345", "9387654"],
        confidence=0.98,
    ),
    Alert(
        id="alert-003",
        timestamp=_now,
        severity="warning",
        category="WEATHER",
        title="Typhoon Yagi South China Sea Alert",
        body="Category 3 typhoon approaching Luzon Strait. 12 VLCCs in Malacca-East Asia corridor executing weather diversions. ETA delays of 36-48 hours projected.",
        affectedChokepoints=["malacca"],
        affectedVessels=["9623456", "9511223"],
        confidence=0.88,
    ),
    Alert(
        id="alert-004",
        timestamp=_now,
        severity="warning",
        category="PORT",
        title="Ras Tanura Terminal Berth Congestion",
        body="Severe berth congestion at Ras Tanura Sea Island. 9 VLCCs at outer anchorage. Average loading delay increased to 54 hours.",
        affectedChokepoints=["hormuz"],
        affectedVessels=["9488765"],
        confidence=0.85,
    ),
    Alert(
        id="alert-005",
        timestamp=_now,
        severity="info",
        category="OPEC",
        title="OPEC+ Joint Ministerial Monitoring Committee",
        body="JMMC reaffirms current production quotas through end of month. Compliance rate estimated at 99.2%. Next formal ministerial meeting scheduled in Vienna.",
        affectedChokepoints=[],
        affectedVessels=[],
        confidence=0.92,
    ),
]

ALERT_TEMPLATES: list[dict] = [
    {
        "category": "AIS",
        "severity": "critical",
        "title": "AIS Spoofing Anomaly Detected",
        "body": "GPS/AIS drift anomaly flagged for tanker off Fujairah anchorage. Circular track pattern indicates electronic spoofing in area.",
        "affectedChokepoints": ["hormuz"],
        "confidence": 0.91,
    },
    {
        "category": "GEOPOLITICAL",
        "severity": "warning",
        "title": "Naval Escort Protocol Activated",
        "body": "Coalition maritime task force escorting commercial tankers through Gulf of Aden corridor. Heightened alert level maintained.",
        "affectedChokepoints": ["bab-el-mandeb"],
        "confidence": 0.89,
    },
    {
        "category": "PORT",
        "severity": "info",
        "title": "Suez Canal Transit Optimization",
        "body": "SCA introduces revised convoy scheduling to reduce average wait time for northbound tankers by 1.5 hours.",
        "affectedChokepoints": ["suez"],
        "confidence": 0.82,
    },
]

ALERTS = MOCK_ALERTS
