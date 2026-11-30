from __future__ import annotations
import random
import uuid
from copy import deepcopy
from datetime import datetime, timezone
from typing import List

from data.mock_alerts import MOCK_ALERTS, ALERT_TEMPLATES
from models.alert import Alert


class AlertService:
    MAX_QUEUE = 200

    def __init__(self) -> None:
        self._alerts: List[Alert] = deepcopy(MOCK_ALERTS)

    def get_recent(self, limit: int = 20) -> List[Alert]:
        return self._alerts[:limit]

    def generate_new(self) -> Alert:
        template = random.choice(ALERT_TEMPLATES)
        new_alert = Alert(
            id=f"alert-{uuid.uuid4().hex[:6]}",
            timestamp=datetime.now(timezone.utc).isoformat(),
            category=template["category"],
            severity=template["severity"],
            title=template["title"],
            body=template["body"],
            affectedChokepoints=template.get("affectedChokepoints", []),
            affectedVessels=template.get("affectedVessels", []),
            confidence=template.get("confidence", 0.88),
        )
        self._alerts.insert(0, new_alert)
        if len(self._alerts) > self.MAX_QUEUE:
            self._alerts = self._alerts[:self.MAX_QUEUE]
        return new_alert

    def next_alert(self) -> Alert:
        return self.generate_new()

    def inject_alert(self) -> Alert:
        return self.generate_new()


alert_service = AlertService()
