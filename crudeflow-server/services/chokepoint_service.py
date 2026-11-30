from __future__ import annotations
import random
from copy import deepcopy
from typing import List

from data.mock_chokepoints import MOCK_CHOKEPOINTS
from models.chokepoint import Chokepoint


class ChokepointService:
    def __init__(self) -> None:
        self._chokepoints: List[Chokepoint] = deepcopy(MOCK_CHOKEPOINTS)

    def get_all(self) -> List[Chokepoint]:
        return self._chokepoints

    def get_by_id(self, chokepoint_id: str) -> Chokepoint | None:
        for cp in self._chokepoints:
            if cp.id == chokepoint_id:
                return cp
        return None

    def tick(self) -> List[Chokepoint]:
        for cp in self._chokepoints:
            cp.vesselQueueCount = max(0, cp.vesselQueueCount + random.randint(-1, 1))
            new_score = max(0.0, min(100.0, cp.disruptionRiskScore + random.uniform(-1.5, 1.5)))
            cp.disruptionRiskScore = round(new_score, 1)
            if cp.disruptionRiskScore >= 75.0:
                cp.riskLevel = "critical"
            elif cp.disruptionRiskScore >= 45.0:
                cp.riskLevel = "elevated"
            else:
                cp.riskLevel = "normal"
        return self._chokepoints


chokepoint_service = ChokepointService()
