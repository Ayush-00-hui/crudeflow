from __future__ import annotations
import random
from models.commodity import CommodityPrice

def generate_history(base: float, count: int = 60, volatility: float = 0.008) -> list[float]:
    arr = [base]
    for _ in range(1, count):
        drift = (random.random() - 0.49) * base * volatility
        arr.append(round(max(0.1, arr[-1] + drift), 2))
    return arr

COMMODITIES: list[CommodityPrice] = [
    CommodityPrice(
        id="brent",
        label="Brent Crude",
        unit="/bbl",
        price=84.27,
        change=1.43,
        changePct=1.73,
        history=generate_history(84.27),
        trend="up",
    ),
    CommodityPrice(
        id="wti",
        label="WTI Crude",
        unit="/bbl",
        price=81.54,
        change=1.18,
        changePct=1.47,
        history=generate_history(81.54),
        trend="up",
    ),
    CommodityPrice(
        id="dubai",
        label="Dubai/Oman",
        unit="/bbl",
        price=83.11,
        change=-0.28,
        changePct=-0.34,
        history=generate_history(83.11, 60, 0.006),
        trend="down",
    ),
    CommodityPrice(
        id="henryhub",
        label="Henry Hub",
        unit="/mmbtu",
        price=2.84,
        change=0.06,
        changePct=2.16,
        history=generate_history(2.84, 60, 0.012),
        trend="up",
    ),
    CommodityPrice(
        id="bdti",
        label="Baltic Dirty Tanker",
        unit="pts",
        price=1247.0,
        change=38.0,
        changePct=3.14,
        history=generate_history(1247.0, 60, 0.015),
        trend="up",
    ),
]

MOCK_COMMODITIES = COMMODITIES
