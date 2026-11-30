// ============================================================
// useScenarioSimulator — What-If scenario engine
// Syncs active scenario with backend; falls back to local calc
// ============================================================

import { useState, useCallback, useMemo } from 'react';
import type { Chokepoint } from '../types';
import { SCENARIO_SHOCKS } from '../data/scenarioShocks';
import { MOCK_CHOKEPOINTS } from '../data/mockChokepoints';
import { apiClient } from '../services/apiClient';

export interface ScenarioImpact {
  brentPrice: number;
  brentDelta: number;
  wtiPrice: number;
  wtiDelta: number;
  freightMultiplier: number;
  transitDelayDays: number;
  shortfallMbbd: number;
  affectedChokepoints: Chokepoint[];
  totalCostBillion: number; // rough economic cost estimate
}

// ---------------------------------------------------------------------------
// Local calculation (used as fallback when API is unavailable)
// ---------------------------------------------------------------------------
function computeImpactLocally(
  scenarioId: string,
  baseBrent: number,
  baseWti: number
): ScenarioImpact | null {
  const scenario = SCENARIO_SHOCKS.find((s) => s.id === scenarioId);
  if (!scenario) return null;

  const brentDelta = (baseBrent * scenario.brentDeltaPct) / 100;
  const wtiDelta = (baseWti * scenario.wtiDeltaPct) / 100;
  const affectedChokepoints = scenario.targetChokepoint
    ? MOCK_CHOKEPOINTS.filter(
        (c) =>
          scenario.affectedRegions.includes('Global') ||
          c.id === scenario.targetChokepoint
      )
    : [];

  const totalCostBillion =
    (scenario.shortfallMbbd * 1e6 * 365 * baseBrent) / 1e9;

  return {
    brentPrice: baseBrent + brentDelta,
    brentDelta,
    wtiPrice: baseWti + wtiDelta,
    wtiDelta,
    freightMultiplier: scenario.freightMultiplier,
    transitDelayDays: scenario.transitDelayDays,
    shortfallMbbd: scenario.shortfallMbbd,
    affectedChokepoints,
    totalCostBillion,
  };
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useScenarioSimulator(baseBrent: number, baseWti: number) {
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [serverImpact, setServerImpact] = useState<ScenarioImpact | null>(null);

  const activeScenario = useMemo(
    () => SCENARIO_SHOCKS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId]
  );

  // Local impact (always computed as fallback)
  const localImpact = useMemo((): ScenarioImpact | null => {
    if (!activeScenario) return null;
    return computeImpactLocally(activeScenario.id, baseBrent, baseWti);
  }, [activeScenario, baseBrent, baseWti]);

  // Use server impact if available, otherwise local
  const impact = serverImpact ?? localImpact;

  const activateScenario = useCallback(
    async (id: string) => {
      // Toggle off if same scenario is clicked again
      if (activeScenarioId === id) {
        setActiveScenarioId(null);
        setServerImpact(null);
        // Notify backend
        apiClient.delete('/api/v1/scenarios/active').catch(() => {/* best effort */});
        return;
      }

      setActiveScenarioId(id);
      setServerImpact(null); // clear stale server impact while loading

      try {
        const res = await apiClient.post<ScenarioImpact>('/api/v1/scenarios/activate', {
          scenario_id: id,
        });
        setServerImpact(res.data);
      } catch {
        // Backend unavailable — local fallback already computed via useMemo
        console.warn('[useScenarioSimulator] API unavailable, using local scenario calc');
      }
    },
    [activeScenarioId]
  );

  const clearScenario = useCallback(async () => {
    setActiveScenarioId(null);
    setServerImpact(null);
    try {
      await apiClient.delete('/api/v1/scenarios/active');
    } catch {
      // best effort
    }
  }, []);

  return {
    scenarios: SCENARIO_SHOCKS,
    activeScenario,
    activeScenarioId,
    impact,
    activateScenario,
    clearScenario,
  };
}
