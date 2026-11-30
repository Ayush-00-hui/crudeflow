// ============================================================
// CrudeFlow — Shared Types & Interfaces
// ============================================================

export type RiskLevel = 'normal' | 'elevated' | 'critical';
export type VesselType = 'VLCC' | 'Suezmax' | 'Aframax' | 'MR';
export type TimeHorizon = 'live' | '24h' | '7d' | '30d';
export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AlertCategory = 'AIS' | 'GEOPOLITICAL' | 'WEATHER' | 'PORT' | 'OPEC';

// --- Commodity / Price Data ---
export interface CommodityPrice {
  id: string;
  label: string;
  unit: string;
  price: number;
  change: number;       // absolute change
  changePct: number;    // % change
  history: number[];    // last 60 data points for sparkline
  trend: 'up' | 'down' | 'flat';
}

// --- Vessel Data ---
export interface AISFlag {
  type: 'spoofing' | 'dark_activity' | 'route_deviation' | 'speed_anomaly';
  description: string;
  confidence: number; // 0–1
}

export interface Vessel {
  imo: string;
  name: string;
  type: VesselType;
  flag: string;
  flagEmoji: string;
  cargoGrade: string;        // e.g. "Arab Light", "Urals", "Bonny Light"
  cargoVolume: number;       // barrels (thousands)
  originPort: string;
  destinationRefinery: string;
  originCountry: string;
  destinationCountry: string;
  lat: number;
  lon: number;
  heading: number;           // degrees 0–360
  speed: number;             // knots
  etaDays: number;
  riskLevel: RiskLevel;
  aisFlags: AISFlag[];
  routeId: string;           // references a ShippingLane
  color: string;             // hex for vessel dot
}

// --- Chokepoint Data ---
export interface Chokepoint {
  id: string;
  name: string;
  shortName: string;
  lat: number;
  lon: number;
  vesselQueueCount: number;
  avgWaitTimeHours: number;
  dailyThroughputMbbd: number;   // million barrels/day
  disruptionRiskScore: number;   // 0–100
  riskLevel: RiskLevel;
  affectedRoutes: string[];
  geopoliticalContext: string;
  transitFeePctCargo: number;
}

// --- Shipping Lane ---
export interface ShippingLane {
  id: string;
  name: string;
  waypoints: [number, number][]; // [lon, lat] pairs
  volumeMbbd: number;
  riskLevel: RiskLevel;
  animationOffset: number;       // for staggered animation
}

// --- Alert / Intelligence ---
export interface Alert {
  id: string;
  timestamp: Date;
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  body: string;
  affectedChokepoints: string[];
  affectedVessels: string[];
  confidence: number; // 0–1
  isExpanded?: boolean;
}

export interface RiskBrief {
  id: string;
  timestamp: Date;
  title: string;
  executiveSummary: string;
  keyRisks: string[];
  affectedCorridors: string[];
  priceImpactEstimate: string;
  confidence: number;
  timeframe: string;
  generatedAt?: string;
}

// --- ML Intelligence & Forecasting ---
export type AnomalyType = 'spoofing' | 'dark_activity' | 'route_deviation' | 'speed_anomaly';
export type AnomalySeverity = 'info' | 'warning' | 'critical';

export interface DetectedAnomaly {
  imo: string;
  vesselName: string;
  type: AnomalyType;
  severity: AnomalySeverity;
  description: string;
  confidence: number;
  anomalyScore: number;
  recommendation: string;
  detectedAt: string;
}

export interface FleetAnomalySummary {
  totalVessels: number;
  flaggedVessels: number;
  anomalyRatePct: number;
  anomaliesByType: {
    spoofing: number;
    dark_activity: number;
    route_deviation: number;
    speed_anomaly: number;
  };
  highRiskVessels: Vessel[];
}

export interface ForecastDataPoint {
  day: number;
  date: string;
  predictedQueue: number;
  predictedWaitHours: number;
  lowerConfidenceHours: number;
  upperConfidenceHours: number;
  disruptionProbability: number;
}

export interface ChokepointForecast {
  chokepointId: string;
  chokepointName: string;
  horizonDays: number;
  currentQueue: number;
  currentWaitHours: number;
  disruptionProbability: number;
  predictedTransitDelayDays: number;
  throughputAtRiskMbbd: number;
  forecastSeries: ForecastDataPoint[];
  alternativeRoute?: string;
  rerouteDelayDays?: number;
  rerouteDescription?: string;
  generatedAt: string;
}

export interface RiskDriver {
  name: string;
  impactPoints: number;
  category: string;
  description: string;
}

export interface RiskScoreBreakdown {
  status: string;
  globalRiskScore: number;
  riskLevel: RiskLevel;
  components: {
    geopolitical: number;
    chokepoint: number;
    supply: number;
    demand: number;
    weather: number;
  };
  confidence: number;
  topDrivers: RiskDriver[];
  historicalTrend?: Array<{
    date: string;
    score: number;
  }>;
  evaluatedAt: string;
}

// --- Refinery / Inventory ---
export interface RegionalInventory {
  region: string;
  currentMmbbl: number;
  capacityMmbbl: number;
  daysOfSupply: number;
  changeWoW: number; // week-over-week %
}

export interface CrackSpread {
  date: string;
  gasoline: number;
  diesel: number;
  jetFuel: number;
}

export interface ImportDependency {
  region: string;
  middleEast: number;
  russia: number;
  westAfrica: number;
  americas: number;
  other: number;
}

// --- Scenario Shock ---
export interface ScenarioShock {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;             // lucide icon name
  targetChokepoint?: string;
  brentDeltaPct: number;   // e.g. +18 = Brent +18%
  wtiDeltaPct: number;
  freightMultiplier: number;
  transitDelayDays: number;
  shortfallMbbd: number;
  affectedRegions: string[];
  severity: RiskLevel;
  isActive?: boolean;
}

// --- Global State Snapshot ---
export interface TelemetrySnapshot {
  commodities: CommodityPrice[];
  vessels: Vessel[];
  chokepoints: Chokepoint[];
  alerts: Alert[];
  globalRiskScore: number;
  activeVesselCount: number;
  timestamp: Date;
}
