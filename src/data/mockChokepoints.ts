// ============================================================
// CrudeFlow — Mock Chokepoint Data
// 5 major maritime chokepoints with live metrics
// ============================================================

import type { Chokepoint } from '../types';

export const MOCK_CHOKEPOINTS: Chokepoint[] = [
  {
    id: 'hormuz',
    name: 'Strait of Hormuz',
    shortName: 'Hormuz',
    lat: 26.5,
    lon: 56.3,
    vesselQueueCount: 47,
    avgWaitTimeHours: 8.4,
    dailyThroughputMbbd: 21.0,
    disruptionRiskScore: 68,
    riskLevel: 'elevated',
    affectedRoutes: ['persian-gulf-asia', 'persian-gulf-europe', 'persian-gulf-cape'],
    geopoliticalContext:
      'Increased IRGC naval activity and drone surveillance reported. US 5th Fleet maintaining presence. Iranian proxy forces conducting exercises 40nm south of transit lane. 3 vessels reported harassment incidents in past 72h.',
    transitFeePctCargo: 0.0,
  },
  {
    id: 'malacca',
    name: 'Strait of Malacca',
    shortName: 'Malacca',
    lat: 2.5,
    lon: 103.8,
    vesselQueueCount: 28,
    avgWaitTimeHours: 3.2,
    dailyThroughputMbbd: 16.2,
    disruptionRiskScore: 29,
    riskLevel: 'normal',
    affectedRoutes: ['persian-gulf-asia', 'west-africa-asia'],
    geopoliticalContext:
      'Normal transit conditions. Joint Indonesia–Malaysia–Singapore coordinated patrols active. Piracy risk LOW. Minor congestion expected during NE monsoon season through December.',
    transitFeePctCargo: 0.0,
  },
  {
    id: 'bab-el-mandeb',
    name: 'Bab el-Mandeb',
    shortName: 'Bab el-Mandeb',
    lat: 12.6,
    lon: 43.5,
    vesselQueueCount: 12,
    avgWaitTimeHours: 22.1,
    dailyThroughputMbbd: 6.2,
    disruptionRiskScore: 87,
    riskLevel: 'critical',
    affectedRoutes: ['persian-gulf-europe'],
    geopoliticalContext:
      'CRITICAL: Active Houthi missile and drone threat zone. 14 vessels struck or targeted in past 30 days. US-UK coalition Operation Prosperity Guardian active. 78% of tankers now rerouting via Cape of Good Hope (+14 days transit). War risk insurance surcharge: +1.8% cargo value.',
    transitFeePctCargo: 1.8,
  },
  {
    id: 'suez',
    name: 'Suez Canal',
    shortName: 'Suez Canal',
    lat: 30.5,
    lon: 32.3,
    vesselQueueCount: 61,
    avgWaitTimeHours: 11.6,
    dailyThroughputMbbd: 5.5,
    disruptionRiskScore: 44,
    riskLevel: 'elevated',
    affectedRoutes: ['persian-gulf-europe'],
    geopoliticalContext:
      'Canal operating normally post-Ever Given grounding. Southbound tanker traffic down 32% YoY due to Red Sea security crisis. Suez Canal Authority reporting revenue decline. Egyptian authorities increasing navigation fees by 15% in Q1.',
    transitFeePctCargo: 0.4,
  },
  {
    id: 'bosphorus',
    name: 'Turkish Straits (Bosphorus)',
    shortName: 'Bosphorus',
    lat: 41.1,
    lon: 29.0,
    vesselQueueCount: 34,
    avgWaitTimeHours: 16.8,
    dailyThroughputMbbd: 2.9,
    disruptionRiskScore: 52,
    riskLevel: 'elevated',
    affectedRoutes: ['caspian-black-sea'],
    geopoliticalContext:
      'Turkey invoking Montreux Convention provisions limiting warship transits. Tanker queue averaging 16+ hours due to new inspection regime on suspected Russian-linked vessels. Insurance costs elevated for Black Sea origin cargoes. Fog-related delays adding 4-6h average.',
    transitFeePctCargo: 0.3,
  },
];
