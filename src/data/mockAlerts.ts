// ============================================================
// CrudeFlow — Mock Alerts & Risk Briefs
// Live intelligence feed simulation
// ============================================================

import type { Alert, RiskBrief } from '../types';

const now = new Date();
const ago = (minutes: number) => new Date(now.getTime() - minutes * 60 * 1000);

export const MOCK_ALERTS: Alert[] = [
  {
    id: 'ALT-001',
    timestamp: ago(4),
    severity: 'critical',
    category: 'AIS',
    title: 'AIS Spoofing Detected — IMO9876012',
    body: 'Vessel "Hormuz Hawk" (IMO9876012) broadcasting GPS position inconsistent with satellite radar track. Position delta: 42nm. Suspected Iranian proxy vessel conducting dark transfer operation NW of Strait of Hormuz. MDAT-GoG notified.',
    affectedChokepoints: ['hormuz'],
    affectedVessels: ['IMO9210987'],
    confidence: 0.85,
  },
  {
    id: 'ALT-002',
    timestamp: ago(12),
    severity: 'critical',
    category: 'GEOPOLITICAL',
    title: 'Houthi Drone Strike — MV Nordic Tanker',
    body: 'Anti-ship ballistic missile (ASBM) strike confirmed on unknown tanker 28nm NE of Bab-el-Mandeb. Vessel identity unconfirmed. All transit traffic halted by UKMTO. Expect 6-18h transit suspension. Brent crude futures +$2.14/bbl in after-hours trading.',
    affectedChokepoints: ['bab-el-mandeb'],
    affectedVessels: [],
    confidence: 0.98,
  },
  {
    id: 'ALT-003',
    timestamp: ago(28),
    severity: 'warning',
    category: 'PORT',
    title: 'Suez Canal Northbound Queue — 61 Vessels',
    body: 'Northbound convoy queue at Port Said now 61 vessels, 18% above seasonal average. Expected clearance delay: +14 hours. SCA attributing backlog to reduced southbound traffic disruption of convoy scheduling. Tanker operators advised to adjust ETAs accordingly.',
    affectedChokepoints: ['suez'],
    affectedVessels: ['IMO9543210'],
    confidence: 0.95,
  },
  {
    id: 'ALT-004',
    timestamp: ago(45),
    severity: 'warning',
    category: 'AIS',
    title: 'Dark Fleet Activity — Baltic Sea',
    body: 'Cluster of 4 Aframax-class vessels operating with intermittent AIS transmissions in Baltic Sea (Gotland–Bornholm corridor). Cargo declared as "general freight" inconsistent with vessel type. Cross-reference with Russian crude export schedules suggests Urals cargo. HELCOM monitoring.',
    affectedChokepoints: [],
    affectedVessels: ['IMO9765432', 'IMO9654012'],
    confidence: 0.78,
  },
  {
    id: 'ALT-005',
    timestamp: ago(67),
    severity: 'warning',
    category: 'GEOPOLITICAL',
    title: 'Iranian IRGC Naval Exercise — Hormuz Proximity',
    body: 'Iranian Revolutionary Guard Corps Navy (IRGCN) announced 72-hour live-fire exercise within 15nm of designated tanker transit lane in Strait of Hormuz. All VLCCs advised to transit with US Naval escort or delay. 11 vessels currently at anchor awaiting clearance.',
    affectedChokepoints: ['hormuz'],
    affectedVessels: [],
    confidence: 0.91,
  },
  {
    id: 'ALT-006',
    timestamp: ago(103),
    severity: 'info',
    category: 'WEATHER',
    title: 'Tropical Cyclone Warning — Arabian Sea',
    body: 'IMD tracking Category 2 cyclone Hamoon tracking NNW at 12 kn, projected to intensify to Category 3 within 36h. Forecast track will affect tanker routes through Arabian Sea. Recommend 150nm deviation south. 8 VLCCs currently in potential impact zone.',
    affectedChokepoints: [],
    affectedVessels: ['IMO9876543', 'IMO9701234'],
    confidence: 0.82,
  },
  {
    id: 'ALT-007',
    timestamp: ago(142),
    severity: 'info',
    category: 'OPEC',
    title: 'OPEC+ Emergency Meeting Scheduled',
    body: 'OPEC+ Secretariat confirms extraordinary ministerial meeting scheduled in 72h. Saudi Energy Minister and Russian Deputy PM expected to attend. Agenda includes supply adjustment review in response to price decline below $80/bbl. Market expects 500K bpd additional cut announcement.',
    affectedChokepoints: [],
    affectedVessels: [],
    confidence: 0.76,
  },
  {
    id: 'ALT-008',
    timestamp: ago(185),
    severity: 'warning',
    category: 'AIS',
    title: 'Route Deviation Detected — MV Bab Guardian',
    body: 'Suezmax vessel "Bab Guardian" (IMO9432109) deviated 85nm east of charted route 180nm south of Bab-el-Mandeb. Vessel now on direct course to unknown anchorage in Gulf of Aden. Cargo: Basrah Medium. Potential STS transfer operation suspected.',
    affectedChokepoints: ['bab-el-mandeb'],
    affectedVessels: ['IMO9432109'],
    confidence: 0.91,
  },
  {
    id: 'ALT-009',
    timestamp: ago(220),
    severity: 'info',
    category: 'PORT',
    title: 'Bosphorus Inspection Delay — New Protocols',
    body: 'Turkish Maritime Authority (DGMMA) implementing enhanced inspection protocol for vessels with Black Sea origin effective immediately. Average inspection time: 4-6 hours additional delay per vessel. 34 vessels currently in queue; average wait now 16.8 hours vs historical 8-10 hour average.',
    affectedChokepoints: ['bosphorus'],
    affectedVessels: ['IMO9543012'],
    confidence: 1.0,
  },
  {
    id: 'ALT-010',
    timestamp: ago(310),
    severity: 'info',
    category: 'GEOPOLITICAL',
    title: 'Malaysia–China SCS Drilling Dispute',
    body: 'Rising tensions in South China Sea following Chinese coast guard vessel incursion near Malaysian drilling block PM3 CAA. Kuala Lumpur lodged diplomatic protest. No direct impact on tanker lanes yet, but Strait of Malacca risk monitoring elevated as a precaution.',
    affectedChokepoints: ['malacca'],
    affectedVessels: [],
    confidence: 0.65,
  },
];

export const MOCK_RISK_BRIEFS: RiskBrief[] = [
  {
    id: 'RB-001',
    timestamp: ago(30),
    title: 'Red Sea Crisis: Extended Houthi Campaign Impact Assessment',
    executiveSummary:
      'The ongoing Houthi campaign in the Red Sea has effectively reduced Bab-el-Mandeb throughput by 42% from peak levels. The energy supply chain impact is now systemic: European refiners face elevated spot premiums as 78% of VLCC operators avoid the Red Sea entirely, adding 14 days and ~$1.4M in additional fuel costs per voyage via the Cape of Good Hope.',
    keyRisks: [
      'European diesel supply tightness: stocks 4% below 5-year average',
      'Asian LNG rerouting creating compounded shipping lane congestion',
      'War risk insurance premiums creating negative carry for smaller operators',
      'Egypt losing ~$600M/month in canal revenue, increasing fiscal pressure',
    ],
    affectedCorridors: ['Bab-el-Mandeb', 'Suez Canal', 'Persian Gulf → Europe'],
    priceImpactEstimate: 'Brent +$4.20–$8.50/bbl sustained premium',
    confidence: 0.88,
    timeframe: 'Next 30–90 days',
  },
  {
    id: 'RB-002',
    timestamp: ago(180),
    title: 'Strait of Hormuz: IRGCN Escalation Risk Assessment Q4',
    executiveSummary:
      'Iranian IRGC naval posturing near the Strait of Hormuz has intensified following recent US sanctions expansion. While a full blockade remains strategically improbable (Iran exports oil through Hormuz), tactical harassment of non-Iranian tankers is increasing. The shadow fleet trafficking Iranian crude is expanding, creating systemic AIS data integrity issues.',
    keyRisks: [
      'Full blockade scenario: global oil price spike $20–45/bbl within 72h',
      '21 Mbbl/d throughput at risk — no viable short-term alternative',
      'Dark fleet expansion degrading AIS situational awareness',
      'US-Iran nuclear negotiation breakdown increasing confrontation risk',
    ],
    affectedCorridors: ['Strait of Hormuz', 'Persian Gulf → Asia', 'Persian Gulf → Europe'],
    priceImpactEstimate: 'Brent +$8–$45/bbl (scenario-dependent)',
    confidence: 0.74,
    timeframe: 'Ongoing (elevated through Q2 next year)',
  },
];
