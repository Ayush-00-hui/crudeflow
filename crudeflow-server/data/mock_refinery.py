from __future__ import annotations
from models.refinery import (
    RegionalInventory,
    CrackSpread,
    ImportDependency,
    FreightRate,
    RefineryData,
)

INVENTORIES: list[RegionalInventory] = [
    RegionalInventory(
        region="US SPR & Commercial",
        currentMmbbl=824.5,
        capacityMmbbl=1100.0,
        daysOfSupply=42.1,
        changeWoW=-1.8,
    ),
    RegionalInventory(
        region="OECD Europe",
        currentMmbbl=456.2,
        capacityMmbbl=680.0,
        daysOfSupply=38.4,
        changeWoW=-0.9,
    ),
    RegionalInventory(
        region="Asia-Pacific (ex-China)",
        currentMmbbl=388.9,
        capacityMmbbl=550.0,
        daysOfSupply=31.2,
        changeWoW=0.4,
    ),
    RegionalInventory(
        region="China Strategic Reserve",
        currentMmbbl=940.0,
        capacityMmbbl=1200.0,
        daysOfSupply=85.0,
        changeWoW=1.2,
    ),
    RegionalInventory(
        region="Middle East Storage",
        currentMmbbl=210.4,
        capacityMmbbl=320.0,
        daysOfSupply=22.5,
        changeWoW=-2.4,
    ),
]

CRACK_SPREADS: list[CrackSpread] = [
    CrackSpread(date="May", gasoline=24.2, diesel=28.5, jetFuel=26.1),
    CrackSpread(date="Jun", gasoline=26.8, diesel=30.1, jetFuel=28.4),
    CrackSpread(date="Jul", gasoline=28.4, diesel=31.8, jetFuel=29.9),
    CrackSpread(date="Aug", gasoline=27.1, diesel=33.2, jetFuel=31.5),
    CrackSpread(date="Sep", gasoline=25.5, diesel=35.0, jetFuel=32.8),
    CrackSpread(date="Oct", gasoline=23.9, diesel=36.4, jetFuel=34.1),
    CrackSpread(date="Nov (Proj)", gasoline=26.4, diesel=38.9, jetFuel=36.2),
]

IMPORT_DEPENDENCY: list[ImportDependency] = [
    ImportDependency(
        region="North America",
        middleEast=12.0,
        russia=0.0,
        westAfrica=8.0,
        americas=72.0,
        other=8.0,
    ),
    ImportDependency(
        region="OECD Europe",
        middleEast=32.0,
        russia=4.0,
        westAfrica=26.0,
        americas=28.0,
        other=10.0,
    ),
    ImportDependency(
        region="Asia-Pacific",
        middleEast=68.0,
        russia=18.0,
        westAfrica=8.0,
        americas=4.0,
        other=2.0,
    ),
    ImportDependency(
        region="India",
        middleEast=46.0,
        russia=38.0,
        westAfrica=10.0,
        americas=4.0,
        other=2.0,
    ),
]

FREIGHT_RATES: list[FreightRate] = [
    FreightRate(route="TD3C: AG -> China (VLCC)", rate=68.5, changePct=4.2, trend="up"),
    FreightRate(route="TD20: WAF -> UKC (Suezmax)", rate=84.2, changePct=2.8, trend="up"),
    FreightRate(route="TD14: Baltic -> UKC (Aframax)", rate=112.0, changePct=-1.1, trend="down"),
    FreightRate(route="TC2: UKC -> USAC (MR Clean)", rate=145.0, changePct=6.5, trend="up"),
]

REFINERY_DATA = RefineryData(
    inventories=INVENTORIES,
    crackSpreads=CRACK_SPREADS,
    importDependency=IMPORT_DEPENDENCY,
    freightRates=FREIGHT_RATES,
)
