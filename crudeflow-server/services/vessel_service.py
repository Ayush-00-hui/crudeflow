from __future__ import annotations
import math
import random
from copy import deepcopy
from typing import Dict, List

from data.mock_vessels import MOCK_VESSELS
from models.vessel import Vessel


class VesselService:
    def __init__(self) -> None:
        self._vessels: List[Vessel] = deepcopy(MOCK_VESSELS)

    def get_all(self) -> List[Vessel]:
        return self._vessels

    def get_by_imo(self, imo: str) -> Vessel | None:
        for v in self._vessels:
            if v.imo == imo:
                return v
        return None

    def tick(self) -> Dict[str, Dict[str, float]]:
        positions: Dict[str, Dict[str, float]] = {}
        for v in self._vessels:
            # Simulate slight drift/movement
            speed_deg = ((v.speed * 5.0) / 3600.0) * (1.0 / 111.0)
            heading_rad = math.radians(v.heading)
            v.lat = max(-85.0, min(85.0, v.lat + math.cos(heading_rad) * speed_deg))
            new_lon = v.lon + math.sin(heading_rad) * speed_deg
            v.lon = new_lon - 360.0 if new_lon > 180.0 else (new_lon + 360.0 if new_lon < -180.0 else new_lon)
            v.heading = (v.heading + random.uniform(-1.0, 1.0)) % 360.0
            positions[v.imo] = {
                "lat": round(v.lat, 4),
                "lon": round(v.lon, 4),
                "heading": round(v.heading, 1),
            }
        return positions


vessel_service = VesselService()
