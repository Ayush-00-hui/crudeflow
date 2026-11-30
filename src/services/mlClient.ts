// ============================================================
// mlClient — Frontend API client for Phase 3 ML endpoints
// ============================================================

import { apiClient } from './apiClient';
import type {
  FleetAnomalySummary,
  ChokepointForecast,
  RiskScoreBreakdown,
  RiskBrief,
  DetectedAnomaly,
} from '../types';

export const mlClient = {
  /**
   * Fetch fleet-wide AIS anomaly detections (spoofing, dark fleet, route deviations).
   */
  async getFleetAnomalies(): Promise<FleetAnomalySummary> {
    const res = await apiClient.get<FleetAnomalySummary>('/api/v1/ml/anomalies');
    return res.data;
  },

  /**
   * Evaluate anomalies for a specific vessel.
   */
  async getVesselAnomalies(imo: string): Promise<DetectedAnomaly> {
    const res = await apiClient.get<DetectedAnomaly>(`/api/v1/ml/anomalies/vessel/${imo}`);
    return res.data;
  },

  /**
   * Fetch 7-day multi-horizon disruption forecast for a chokepoint.
   */
  async getChokepointForecast(
    chokepointId: string,
    horizonDays = 7
  ): Promise<ChokepointForecast> {
    const res = await apiClient.get<ChokepointForecast>(
      `/api/v1/ml/forecasts/${chokepointId}?horizon_days=${horizonDays}`
    );
    return res.data;
  },

  /**
   * Fetch forecasts for all 5 chokepoints.
   */
  async getAllForecasts(horizonDays = 7): Promise<ChokepointForecast[]> {
    const res = await apiClient.get<ChokepointForecast[]>(
      `/api/v1/ml/forecasts?horizon_days=${horizonDays}`
    );
    return res.data;
  },

  /**
   * Fetch economic reroute impact for avoiding a congested chokepoint.
   */
  async getRerouteAnalysis(chokepointId: string, cargoVolumeKbbl = 2000) {
    const res = await apiClient.get(
      `/api/v1/ml/forecasts/${chokepointId}/reroute?cargo_volume_kbbl=${cargoVolumeKbbl}`
    );
    return res.data;
  },

  /**
   * Fetch real-time 5-pillar composite Global Supply Disruption Risk Index.
   */
  async getRiskScoreBreakdown(): Promise<RiskScoreBreakdown> {
    const res = await apiClient.get<RiskScoreBreakdown>('/api/v1/ml/risk-score');
    return res.data;
  },

  /**
   * Fetch synthesized institutional AI risk briefs.
   */
  async getAIBriefs(limit = 10): Promise<RiskBrief[]> {
    const res = await apiClient.get<RiskBrief[]>(`/api/v1/ml/briefs?limit=${limit}`);
    return res.data.map((b) => ({
      ...b,
      timestamp: b.generatedAt ? new Date(b.generatedAt) : new Date(),
    }));
  },

  /**
   * Request generation of a targeted brief (e.g. for an active scenario).
   */
  async generateBrief(params?: { scenario_id?: string; imo?: string }): Promise<RiskBrief> {
    const res = await apiClient.post<RiskBrief>('/api/v1/ml/briefs/generate', params ?? {});
    return {
      ...res.data,
      timestamp: res.data.generatedAt ? new Date(res.data.generatedAt) : new Date(),
    };
  },
};
