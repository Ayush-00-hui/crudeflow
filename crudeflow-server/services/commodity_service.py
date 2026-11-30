from __future__ import annotations
import random
from copy import deepcopy
from typing import List

from data.mock_commodities import MOCK_COMMODITIES
from models.commodity import CommodityPrice


class CommodityService:
    HISTORY_MAX = 60
    WALK_PCT = 0.0015  # ±0.15%

    def __init__(self) -> None:
        self._prices: List[CommodityPrice] = deepcopy(MOCK_COMMODITIES)

    def get_all(self) -> List[CommodityPrice]:
        return self._prices

    def tick(self) -> List[CommodityPrice]:
        for item in self._prices:
            delta_pct = random.uniform(-self.WALK_PCT, self.WALK_PCT)
            new_price = round(item.price * (1 + delta_pct), 2)
            item.change = round(new_price - item.price, 2)
            if item.history:
                baseline = item.history[0]
                item.changePct = round(((new_price - baseline) / baseline) * 100, 2)
            else:
                item.changePct = round(delta_pct * 100, 2)

            item.trend = "up" if item.change >= 0 else "down"
            item.price = new_price
            item.history = (item.history + [new_price])[-self.HISTORY_MAX:]

        return self._prices


commodity_service = CommodityService()
