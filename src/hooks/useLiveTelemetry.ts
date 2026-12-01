// ============================================================
// useLiveTelemetry — Live telemetry via WebSocket + REST API
// Preserves CHOKEPOINT_UPDATE, VESSEL_POSITIONS, COMMODITY_TICK,
// RISK_SCORE_UPDATE, ALERT_NEW + offline mock fallback
// ============================================================

import { useState, useEffect, useRef, useCallback } from 'react';
import type {
  CommodityPrice,
  Vessel,
  Chokepoint,
  Alert,
  TelemetrySnapshot,
} from '../types';

import { BASE_COMMODITIES } from '../data/mockCommodities';
import { MOCK_VESSELS } from '../data/mockVessels';
import { MOCK_CHOKEPOINTS } from '../data/mockChokepoints';
import { MOCK_ALERTS } from '../data/mockAlerts';

import { apiClient } from '../services/apiClient';
import { useWebSocket } from './useWebSocket';

const TICK_INTERVAL_MS = 3000;
const VESSEL_MOVE_INTERVAL_MS = 5000;

function tickPrice(c: CommodityPrice, scenarioBrentDelta = 0): CommodityPrice {
  const volatility = c.id === 'bdti' ? 0.004 : 0.0015;
  const drift = (Math.random() - 0.49) * c.price * volatility;
  const scenarioAdj = c.id === 'brent' ? (c.price * scenarioBrentDelta) / 100 / 20 : 0;
  const newPrice = Math.max(0.01, c.price + drift + scenarioAdj);
  const base = BASE_COMMODITIES.find((b) => b.id === c.id)?.price ?? c.price;
  const change = newPrice - base;
  const changePct = (change / base) * 100;
  const newHistory = [...c.history.slice(1), newPrice];
  return {
    ...c,
    price: newPrice,
    change,
    changePct,
    history: newHistory,
    trend: drift + scenarioAdj > 0 ? 'up' : 'down',
  };
}

function moveVessel(v: Vessel): Vessel {
  const speedDeg = ((v.speed * VESSEL_MOVE_INTERVAL_MS) / 1000 / 3600) * (1 / 111);
  const headingRad = (v.heading * Math.PI) / 180;
  const newLat = v.lat + Math.cos(headingRad) * speedDeg;
  const newLon = v.lon + Math.sin(headingRad) * speedDeg;
  const clampedLat = Math.max(-85, Math.min(85, newLat));
  const clampedLon = newLon > 180 ? newLon - 360 : newLon < -180 ? newLon + 360 : newLon;
  return {
    ...v,
    lat: clampedLat,
    lon: clampedLon,
    etaDays: Math.max(0, v.etaDays - VESSEL_MOVE_INTERVAL_MS / 86400000),
  };
}

function computeGlobalRisk(scenarioActive: boolean, scenarioSeverity?: string): number {
  let base = 42;
  if (scenarioActive) {
    if (scenarioSeverity === 'critical') base = 78;
    else if (scenarioSeverity === 'elevated') base = 62;
    else base = 55;
  }
  const drift = (Math.random() - 0.5) * 2;
  return Math.max(0, Math.min(100, base + drift));
}

export interface LiveTelemetryOptions {
  scenarioBrentDelta?: number;
  scenarioActive?: boolean;
  scenarioSeverity?: string;
}

export function useLiveTelemetry(options: LiveTelemetryOptions = {}) {
  const [commodities, setCommodities] = useState<CommodityPrice[]>(() =>
    BASE_COMMODITIES.map((c) => ({ ...c }))
  );
  const [vessels, setVessels] = useState<Vessel[]>(() =>
    MOCK_VESSELS.map((v) => ({ ...v }))
  );
  const [chokepoints, setChokepoints] = useState<Chokepoint[]>(() =>
    MOCK_CHOKEPOINTS.map((cp) => ({ ...cp }))
  );
  const [alerts, setAlerts] = useState<Alert[]>(() =>
    MOCK_ALERTS.map((a) => ({ ...a }))
  );
  const [globalRiskScore, setGlobalRiskScore] = useState(42);
  const [useLive, setUseLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(() => new Date());

  const alertIndexRef = useRef(0);
  const { scenarioBrentDelta = 0, scenarioActive = false, scenarioSeverity } = options;

  const { subscribe, unsubscribe } = useWebSocket();

  // Initial snapshot from REST
  useEffect(() => {
    apiClient
      .get<TelemetrySnapshot>('/api/v1/telemetry/snapshot')
      .then((res) => {
        const snap = res.data;
        if (snap.commodities?.length) setCommodities(snap.commodities);
        if (snap.vessels?.length) setVessels(snap.vessels);
        if (snap.chokepoints?.length) setChokepoints(snap.chokepoints);
        if (snap.alerts?.length) {
          setAlerts(snap.alerts.map((a) => ({ ...a, timestamp: new Date(a.timestamp) })));
        }
        if (typeof snap.globalRiskScore === 'number') setGlobalRiskScore(snap.globalRiskScore);
        setUseLive(true);
        setLastUpdated(new Date());
      })
      .catch(() => {
        setUseLive(false);
      });
  }, []);

  const handleCommodityTick = useCallback(
    (payload: unknown) => {
      const data = payload as { commodities: CommodityPrice[] };
      if (data?.commodities?.length) {
        if (scenarioBrentDelta !== 0) {
          setCommodities(data.commodities.map((c) => tickPrice(c, scenarioBrentDelta)));
        } else {
          setCommodities(data.commodities);
        }
        setLastUpdated(new Date());
      }
    },
    [scenarioBrentDelta]
  );

  const handleVesselPositions = useCallback((payload: unknown) => {
    const data = payload as {
      positions: Record<string, { lat: number; lon: number; heading: number }>;
    };
    if (data?.positions) {
      setVessels((prev) =>
        prev.map((v) => {
          const upd = data.positions[v.imo];
          return upd ? { ...v, ...upd } : v;
        })
      );
      setLastUpdated(new Date());
    }
  }, []);

  const handleAlertNew = useCallback((payload: unknown) => {
    const data = payload as { alert: Alert };
    if (data?.alert) {
      const normalized = { ...data.alert, timestamp: new Date(data.alert.timestamp) };
      setAlerts((prev) => [normalized, ...prev.slice(0, 24)]);
      setLastUpdated(new Date());
    }
  }, []);

  const handleChokepointUpdate = useCallback((payload: unknown) => {
    const data = payload as { chokepoints?: Chokepoint[] };
    if (data?.chokepoints?.length) {
      setChokepoints(data.chokepoints);
      setLastUpdated(new Date());
    }
  }, []);

  const handleRiskScoreUpdate = useCallback((payload: unknown) => {
    const data = payload as { globalRiskScore: number };
    if (typeof data?.globalRiskScore === 'number') {
      setGlobalRiskScore(data.globalRiskScore);
      setLastUpdated(new Date());
    }
  }, []);

  useEffect(() => {
    if (!useLive) return;
    subscribe('COMMODITY_TICK', handleCommodityTick);
    subscribe('VESSEL_POSITIONS', handleVesselPositions);
    subscribe('ALERT_NEW', handleAlertNew);
    subscribe('CHOKEPOINT_UPDATE', handleChokepointUpdate);
    subscribe('RISK_SCORE_UPDATE', handleRiskScoreUpdate);
    return () => {
      unsubscribe('COMMODITY_TICK', handleCommodityTick);
      unsubscribe('VESSEL_POSITIONS', handleVesselPositions);
      unsubscribe('ALERT_NEW', handleAlertNew);
      unsubscribe('CHOKEPOINT_UPDATE', handleChokepointUpdate);
      unsubscribe('RISK_SCORE_UPDATE', handleRiskScoreUpdate);
    };
  }, [
    useLive,
    subscribe,
    unsubscribe,
    handleCommodityTick,
    handleVesselPositions,
    handleAlertNew,
    handleChokepointUpdate,
    handleRiskScoreUpdate,
  ]);

  // Offline demonstration fallback loops
  useEffect(() => {
    if (useLive) return;
    const interval = setInterval(() => {
      setCommodities((prev) => prev.map((c) => tickPrice(c, scenarioBrentDelta)));
      setGlobalRiskScore(computeGlobalRisk(scenarioActive, scenarioSeverity));
      setLastUpdated(new Date());
    }, TICK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [useLive, scenarioBrentDelta, scenarioActive, scenarioSeverity]);

  useEffect(() => {
    if (useLive) return;
    const interval = setInterval(() => {
      setVessels((prev) => prev.map(moveVessel));
    }, VESSEL_MOVE_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [useLive]);

  useEffect(() => {
    if (useLive) return;
    const interval = setInterval(() => {
      const newAlert: Alert = {
        ...MOCK_ALERTS[alertIndexRef.current % MOCK_ALERTS.length],
        id: `ALT-LIVE-${Date.now()}`,
        timestamp: new Date(),
      };
      alertIndexRef.current++;
      setAlerts((prev) => [newAlert, ...prev.slice(0, 24)]);
    }, 18000);
    return () => clearInterval(interval);
  }, [useLive]);

  return {
    commodities,
    vessels,
    chokepoints,
    alerts,
    globalRiskScore,
    isLiveBackend: useLive,
    lastUpdated,
  };
}
