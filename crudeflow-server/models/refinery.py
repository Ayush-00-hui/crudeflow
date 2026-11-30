from __future__ import annotations
from typing import List
from pydantic import BaseModel, ConfigDict


class RegionalInventory(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    region: str
    currentMmbbl: float
    capacityMmbbl: float
    daysOfSupply: float
    changeWoW: float


class CrackSpread(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    date: str
    gasoline: float
    diesel: float
    jetFuel: float


class ImportDependency(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    region: str
    middleEast: float
    russia: float
    westAfrica: float
    americas: float
    other: float


class FreightRate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    route: str
    rate: float
    changePct: float
    trend: str


class RefineryData(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    inventories: List[RegionalInventory]
    crackSpreads: List[CrackSpread]
    importDependency: List[ImportDependency]
    freightRates: List[FreightRate]
