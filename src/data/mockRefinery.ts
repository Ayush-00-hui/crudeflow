// ============================================================
// CrudeFlow — Mock Refinery & Inventory Data
// Regional crude stocks, crack spreads, import dependency
// ============================================================

import type { RegionalInventory, CrackSpread, ImportDependency } from '../types';

export const REGIONAL_INVENTORIES: RegionalInventory[] = [
  {
    region: 'US SPR',
    currentMmbbl: 371.2,
    capacityMmbbl: 713.5,
    daysOfSupply: 18.6,
    changeWoW: -0.8,
  },
  {
    region: 'US Commercial',
    currentMmbbl: 432.8,
    capacityMmbbl: 580.0,
    daysOfSupply: 24.2,
    changeWoW: +1.2,
  },
  {
    region: 'OECD Europe',
    currentMmbbl: 758.4,
    capacityMmbbl: 1050.0,
    daysOfSupply: 86.4,
    changeWoW: -2.1,
  },
  {
    region: 'China SPR',
    currentMmbbl: 325.0,
    capacityMmbbl: 503.0,
    daysOfSupply: 90.0,
    changeWoW: +3.4,
  },
  {
    region: 'Japan',
    currentMmbbl: 92.4,
    capacityMmbbl: 140.0,
    daysOfSupply: 68.5,
    changeWoW: -0.5,
  },
  {
    region: 'South Korea',
    currentMmbbl: 41.3,
    capacityMmbbl: 65.0,
    daysOfSupply: 71.2,
    changeWoW: +0.9,
  },
  {
    region: 'India',
    currentMmbbl: 28.6,
    capacityMmbbl: 56.0,
    daysOfSupply: 15.2,
    changeWoW: -1.8,
  },
];

// Last 12 months of crack spread data
export const CRACK_SPREAD_HISTORY: CrackSpread[] = [
  { date: 'Dec', gasoline: 18.4, diesel: 24.6, jetFuel: 22.1 },
  { date: 'Jan', gasoline: 14.2, diesel: 28.3, jetFuel: 19.8 },
  { date: 'Feb', gasoline: 12.8, diesel: 31.4, jetFuel: 18.4 },
  { date: 'Mar', gasoline: 16.5, diesel: 27.8, jetFuel: 21.2 },
  { date: 'Apr', gasoline: 21.3, diesel: 23.1, jetFuel: 25.4 },
  { date: 'May', gasoline: 25.8, diesel: 20.4, jetFuel: 28.6 },
  { date: 'Jun', gasoline: 28.4, diesel: 18.9, jetFuel: 31.2 },
  { date: 'Jul', gasoline: 31.2, diesel: 17.6, jetFuel: 33.8 },
  { date: 'Aug', gasoline: 29.6, diesel: 19.2, jetFuel: 32.1 },
  { date: 'Sep', gasoline: 24.1, diesel: 22.4, jetFuel: 26.8 },
  { date: 'Oct', gasoline: 19.8, diesel: 25.6, jetFuel: 23.4 },
  { date: 'Nov', gasoline: 17.2, diesel: 26.8, jetFuel: 20.9 },
];

export const IMPORT_DEPENDENCY: ImportDependency[] = [
  {
    region: 'Europe',
    middleEast: 32,
    russia: 18,
    westAfrica: 14,
    americas: 22,
    other: 14,
  },
  {
    region: 'China',
    middleEast: 48,
    russia: 22,
    westAfrica: 10,
    americas: 8,
    other: 12,
  },
  {
    region: 'Japan',
    middleEast: 92,
    russia: 2,
    westAfrica: 2,
    americas: 2,
    other: 2,
  },
  {
    region: 'South Korea',
    middleEast: 68,
    russia: 5,
    westAfrica: 10,
    americas: 12,
    other: 5,
  },
  {
    region: 'India',
    middleEast: 42,
    russia: 38,
    westAfrica: 8,
    americas: 4,
    other: 8,
  },
  {
    region: 'USA',
    middleEast: 12,
    russia: 0,
    westAfrica: 8,
    americas: 72,
    other: 8,
  },
];

// Freight rate index (BDTI) last 12 months
export const FREIGHT_RATE_HISTORY = [
  { date: 'Dec', vlcc: 1180, suezmax: 1050, aframax: 920 },
  { date: 'Jan', vlcc: 1240, suezmax: 1120, aframax: 980 },
  { date: 'Feb', vlcc: 1380, suezmax: 1210, aframax: 1080 },
  { date: 'Mar', vlcc: 1520, suezmax: 1340, aframax: 1180 },
  { date: 'Apr', vlcc: 1480, suezmax: 1290, aframax: 1120 },
  { date: 'May', vlcc: 1420, suezmax: 1240, aframax: 1060 },
  { date: 'Jun', vlcc: 1350, suezmax: 1180, aframax: 1000 },
  { date: 'Jul', vlcc: 1280, suezmax: 1120, aframax: 950 },
  { date: 'Aug', vlcc: 1310, suezmax: 1160, aframax: 980 },
  { date: 'Sep', vlcc: 1390, suezmax: 1230, aframax: 1050 },
  { date: 'Oct', vlcc: 1450, suezmax: 1310, aframax: 1120 },
  { date: 'Nov', vlcc: 1342, suezmax: 1218, aframax: 1046 },
];
