from __future__ import annotations
from copy import deepcopy
from typing import List, Optional

from data.scenario_shocks import MOCK_SCENARIOS
from models.scenario import ScenarioShock, ScenarioImpact


class ScenarioService:
    def __init__(self) -> None:
        self._scenarios: List[ScenarioShock] = deepcopy(MOCK_SCENARIOS)
        self._active: Optional[ScenarioShock] = None

    def get_all(self) -> List[ScenarioShock]:
        return self._scenarios

    def get_by_id(self, scenario_id: str) -> Optional[ScenarioShock]:
        return next((s for s in self._scenarios if s.id == scenario_id), None)

    def get_active(self) -> Optional[ScenarioShock]:
        return self._active

    def activate(self, scenario_id: str) -> Optional[ScenarioImpact]:
        target = next((s for s in self._scenarios if s.id == scenario_id), None)
        if not target:
            return None

        for s in self._scenarios:
            s.isActive = s.id == scenario_id

        self._active = target
        return ScenarioImpact(
            scenarioId=target.id,
            brentDeltaPct=target.brentDeltaPct,
            wtiDeltaPct=target.wtiDeltaPct,
            freightMultiplier=target.freightMultiplier,
            transitDelayDays=target.transitDelayDays,
            shortfallMbbd=target.shortfallMbbd,
            affectedRegions=target.affectedRegions,
            severity=target.severity,
        )

    def clear(self) -> bool:
        for s in self._scenarios:
            s.isActive = False
        self._active = None
        return True


scenario_service = ScenarioService()
