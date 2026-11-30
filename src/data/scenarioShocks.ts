// ============================================================
// CrudeFlow — Scenario Shock Definitions
// Pre-defined geopolitical/supply shock scenarios
// ============================================================

import type { ScenarioShock } from '../types';

export const SCENARIO_SHOCKS: ScenarioShock[] = [
  {
    id: 'hormuz-blockade-40',
    name: 'Strait of Hormuz 40% Blockade',
    shortName: 'Hormuz Blockade',
    description:
      'Iran initiates a partial closure of the Strait of Hormuz, blocking 40% of normal throughput. IRGCN mines and vessel seizures disrupt transit. 8.4 Mbbl/d offline.',
    icon: 'AlertTriangle',
    targetChokepoint: 'hormuz',
    brentDeltaPct: +28.4,
    wtiDeltaPct: +24.1,
    freightMultiplier: 3.2,
    transitDelayDays: 21,
    shortfallMbbd: 8.4,
    affectedRegions: ['Europe', 'Japan', 'South Korea', 'China'],
    severity: 'critical',
  },
  {
    id: 'red-sea-reroute',
    name: 'Full Red Sea Reroute (Cape of Good Hope)',
    shortName: 'Red Sea Reroute',
    description:
      'All remaining tanker traffic diverts via Cape of Good Hope following escalation of Houthi missile campaign. Adds 14 days average transit time. Zero throughput via Bab-el-Mandeb and Suez Canal.',
    icon: 'Navigation',
    targetChokepoint: 'bab-el-mandeb',
    brentDeltaPct: +11.2,
    wtiDeltaPct: +9.8,
    freightMultiplier: 2.1,
    transitDelayDays: 14,
    shortfallMbbd: 3.8,
    affectedRegions: ['Europe', 'Mediterranean'],
    severity: 'critical',
  },
  {
    id: 'opec-cut-1500',
    name: 'OPEC+ 1.5 Mbpd Emergency Cut',
    shortName: 'OPEC+ Cut 1.5M',
    description:
      'OPEC+ announces emergency production cut of 1.5 million barrels per day effective immediately, citing price stability concerns. Saudi Arabia leads with 800K bpd voluntary reduction.',
    icon: 'TrendingDown',
    brentDeltaPct: +14.6,
    wtiDeltaPct: +13.2,
    freightMultiplier: 1.4,
    transitDelayDays: 0,
    shortfallMbbd: 1.5,
    affectedRegions: ['Global'],
    severity: 'elevated',
  },
  {
    id: 'libya-disruption',
    name: 'Libya Export Force Majeure',
    shortName: 'Libya Force Majeure',
    description:
      'Armed faction seizes key Libyan oil terminals (Es Sider, Ras Lanuf). NOC declares force majeure. Libyan production falls from 1.2 Mbpd to near zero within 48h.',
    icon: 'Zap',
    brentDeltaPct: +6.8,
    wtiDeltaPct: +5.4,
    freightMultiplier: 1.3,
    transitDelayDays: 2,
    shortfallMbbd: 1.2,
    affectedRegions: ['Europe', 'Mediterranean'],
    severity: 'elevated',
  },
  {
    id: 'sanctions-escalation',
    name: 'Iran/Russia Sanctions Escalation',
    shortName: 'Sanctions Escalation',
    description:
      'US Treasury designates 85 additional shadow fleet vessels and tightens Russia price cap enforcement. Combined Russia + Iran export reduction of 2.8 Mbpd. Major dark fleet disruption.',
    icon: 'Shield',
    brentDeltaPct: +18.3,
    wtiDeltaPct: +16.1,
    freightMultiplier: 1.8,
    transitDelayDays: 5,
    shortfallMbbd: 2.8,
    affectedRegions: ['Europe', 'India', 'China'],
    severity: 'critical',
  },
  {
    id: 'hurricane-gulf',
    name: 'Major Hurricane — US Gulf Coast',
    shortName: 'Gulf Hurricane',
    description:
      'Category 4 hurricane makes landfall near Houston. US Gulf of Mexico production shut-in: 1.8 Mbpd for 3-4 weeks. Major refinery damage along Texas-Louisiana coast.',
    icon: 'Wind',
    brentDeltaPct: +8.2,
    wtiDeltaPct: +12.4,
    freightMultiplier: 1.6,
    transitDelayDays: 7,
    shortfallMbbd: 1.8,
    affectedRegions: ['USA', 'Americas', 'Atlantic'],
    severity: 'elevated',
  },
];
