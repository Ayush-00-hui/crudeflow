from __future__ import annotations
from typing import List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


class CommodityPrice(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    id: str
    label: str
    unit: str
    price: float
    change: float
    changePct: float
    history: List[float] = Field(default_factory=list)
    trend: Literal["up", "down", "flat"] = "flat"


class CommodityTick(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    commodities: List[CommodityPrice]
    timestamp: str
    seq_id: Optional[int] = Field(default=None, alias="seqId")
