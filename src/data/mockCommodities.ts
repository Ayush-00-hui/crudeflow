// ============================================================
// CrudeFlow — Mock Commodity Prices
// Live-ticking price simulation seed data
// ============================================================

import type { CommodityPrice } from '../types';

function generateHistory(base: number, count = 60, volatility = 0.008): number[] {
  const arr: number[] = [base];
  for (let i = 1; i < count; i++) {
    const drift = (Math.random() - 0.49) * base * volatility;
    arr.push(Math.max(0, arr[i - 1] + drift));
  }
  return arr;
}

export const BASE_COMMODITIES: CommodityPrice[] = [
  {
    id: 'brent',
    label: 'Brent Crude',
    unit: '/bbl',
    price: 84.27,
    change: +1.43,
    changePct: +1.73,
    history: generateHistory(84.27),
    trend: 'up',
  },
  {
    id: 'wti',
    label: 'WTI Crude',
    unit: '/bbl',
    price: 81.54,
    change: +1.18,
    changePct: +1.47,
    history: generateHistory(81.54),
    trend: 'up',
  },
  {
    id: 'dubai',
    label: 'Dubai/Oman',
    unit: '/bbl',
    price: 83.11,
    change: -0.28,
    changePct: -0.34,
    history: generateHistory(83.11, 60, 0.006),
    trend: 'down',
  },
  {
    id: 'henryhub',
    label: 'Henry Hub',
    unit: '/MMBtu',
    price: 2.74,
    change: +0.04,
    changePct: +1.48,
    history: generateHistory(2.74, 60, 0.012),
    trend: 'up',
  },
  {
    id: 'bdti',
    label: 'Baltic Dirty',
    unit: ' pts',
    price: 1342,
    change: -18,
    changePct: -1.32,
    history: generateHistory(1342, 60, 0.009),
    trend: 'down',
  },
];
