// ============================================================
// BottomAnalyticsDock.tsx — Expandable Enterprise Analytics Workspace
// Apache ECharts + ML Risk + Congestion Forecasts + Sankey + Fleet
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  Anchor,
  ShieldAlert,
  Ship,
  GitBranch,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { EChartsOption } from 'echarts';
import type {
  ChokepointForecast,
  CommodityPrice,
  RiskScoreBreakdown,
  Vessel,
} from '../../types';
import type { ScenarioImpact } from '../../hooks/useScenarioSimulator';
import { useAppStore, type BottomDockTab } from '../../stores/useAppStore';
import { EChartBox } from '../charts/EChartBox';
import { mlClient } from '../../services/mlClient';
import { IMPORT_DEPENDENCY, CRACK_SPREAD_HISTORY } from '../../data/mockRefinery';
import { FleetIntelligenceView } from '../fleet/FleetIntelligenceView';

interface BottomAnalyticsDockProps {
  commodities: CommodityPrice[];
  vessels: Vessel[];
  impact: ScenarioImpact | null;
  onSelectVessel: (v: Vessel) => void;
}

const DOCK_TABS: {
  id: BottomDockTab;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
}[] = [
  { id: 'markets', label: 'Market Analytics', icon: TrendingUp },
  { id: 'forecasts', label: 'Congestion Forecasts', icon: Anchor },
  { id: 'risk', label: 'Risk Intelligence', icon: ShieldAlert },
  { id: 'fleet', label: 'Fleet Intelligence', icon: Ship },
  { id: 'supply', label: 'Supply Flows (Sankey)', icon: GitBranch },
];

export function BottomAnalyticsDock({
  commodities,
  vessels,
  impact,
  onSelectVessel,
}: BottomAnalyticsDockProps) {
  const open = useAppStore((s) => s.bottomDockOpen);
  const toggleOpen = useAppStore((s) => s.toggleBottomDock);
  const activeTab = useAppStore((s) => s.bottomDockTab);
  const setActiveTab = useAppStore((s) => s.setBottomDockTab);

  const [riskData, setRiskData] = useState<RiskScoreBreakdown | null>(null);
  const [forecasts, setForecasts] = useState<ChokepointForecast[]>([]);
  const [selectedCpId, setSelectedCpId] = useState<string>('hormuz');

  useEffect(() => {
    if (!open) return;
    if (activeTab === 'risk' && !riskData) {
      mlClient.getRiskScoreBreakdown().then(setRiskData).catch(() => {});
    }
    if (activeTab === 'forecasts' && forecasts.length === 0) {
      mlClient.getAllForecasts(7).then(setForecasts).catch(() => {});
    }
  }, [open, activeTab, riskData, forecasts.length]);

  // 1. Market Analytics ECharts Option (Commodity Price Series + Crack Spreads)
  const marketOption = useMemo<EChartsOption>(() => {
    const brent = commodities.find((c) => c.id === 'brent');
    const wti = commodities.find((c) => c.id === 'wti');
    const dubai = commodities.find((c) => c.id === 'dubai');
    const len = brent?.history.length ?? 0;
    const xAxis = Array.from({ length: len }, (_, i) => `T-${len - i}`);

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0B1220',
        borderColor: '#203247',
        textStyle: { color: '#E2E8F0', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      legend: {
        data: ['Brent Crude', 'WTI Crude', 'Dubai Fateh'],
        textStyle: { color: '#94A3B8', fontFamily: 'JetBrains Mono', fontSize: 10 },
        top: 0,
      },
      grid: { left: 46, right: 20, top: 28, bottom: 26 },
      xAxis: {
        type: 'category',
        data: xAxis,
        axisLine: { lineStyle: { color: '#203247' } },
        axisLabel: { color: '#64748B', fontSize: 9, fontFamily: 'JetBrains Mono' },
      },
      yAxis: {
        type: 'value',
        scale: true,
        splitLine: { lineStyle: { color: '#203247', type: 'dashed' } },
        axisLabel: {
          color: '#94A3B8',
          fontSize: 9,
          fontFamily: 'JetBrains Mono',
          formatter: '${value}',
        },
      },
      series: [
        {
          name: 'Brent Crude',
          type: 'line',
          smooth: true,
          showSymbol: false,
          data: brent?.history ?? [],
          lineStyle: { color: '#38BDF8', width: 2 },
          areaStyle: { color: 'rgba(56, 189, 248, 0.08)' },
        },
        {
          name: 'WTI Crude',
          type: 'line',
          smooth: true,
          showSymbol: false,
          data: wti?.history ?? [],
          lineStyle: { color: '#14B8A6', width: 2 },
        },
        {
          name: 'Dubai Fateh',
          type: 'line',
          smooth: true,
          showSymbol: false,
          data: dubai?.history ?? [],
          lineStyle: { color: '#F59E0B', width: 1.5, type: 'dashed' },
        },
      ],
    };
  }, [commodities]);

  const crackOption = useMemo<EChartsOption>(() => {
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0B1220',
        borderColor: '#203247',
        textStyle: { color: '#E2E8F0', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      legend: {
        data: ['Gasoline', 'Diesel', 'Jet Fuel'],
        textStyle: { color: '#94A3B8', fontFamily: 'JetBrains Mono', fontSize: 10 },
        top: 0,
      },
      grid: { left: 44, right: 16, top: 28, bottom: 24 },
      xAxis: {
        type: 'category',
        data: CRACK_SPREAD_HISTORY.map((d) => d.date),
        axisLine: { lineStyle: { color: '#203247' } },
        axisLabel: { color: '#64748B', fontSize: 9, fontFamily: 'JetBrains Mono' },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#203247', type: 'dashed' } },
        axisLabel: { color: '#94A3B8', fontSize: 9, fontFamily: 'JetBrains Mono' },
      },
      series: [
        {
          name: 'Gasoline',
          type: 'bar',
          data: CRACK_SPREAD_HISTORY.map((d) => d.gasoline),
          itemStyle: { color: '#22C55E' },
        },
        {
          name: 'Diesel',
          type: 'bar',
          data: CRACK_SPREAD_HISTORY.map((d) => d.diesel),
          itemStyle: { color: '#F59E0B' },
        },
        {
          name: 'Jet Fuel',
          type: 'bar',
          data: CRACK_SPREAD_HISTORY.map((d) => d.jetFuel),
          itemStyle: { color: '#38BDF8' },
        },
      ],
    };
  }, []);

  // 2. Chokepoint Congestion Forecast with Confidence Bands
  const selectedForecast = useMemo(
    () => forecasts.find((f) => f.chokepointId === selectedCpId) ?? forecasts[0],
    [forecasts, selectedCpId]
  );

  const forecastOption = useMemo<EChartsOption>(() => {
    const series = selectedForecast?.forecastSeries ?? [];
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0B1220',
        borderColor: '#203247',
        textStyle: { color: '#E2E8F0', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      legend: {
        data: ['Predicted Wait (h)', 'Upper Band', 'Lower Band'],
        textStyle: { color: '#94A3B8', fontFamily: 'JetBrains Mono', fontSize: 10 },
        top: 0,
      },
      grid: { left: 46, right: 20, top: 28, bottom: 26 },
      xAxis: {
        type: 'category',
        data: series.map((s) => s.date),
        axisLine: { lineStyle: { color: '#203247' } },
        axisLabel: { color: '#64748B', fontSize: 9, fontFamily: 'JetBrains Mono' },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#203247', type: 'dashed' } },
        axisLabel: {
          color: '#94A3B8',
          fontSize: 9,
          fontFamily: 'JetBrains Mono',
          formatter: '{value}h',
        },
      },
      series: [
        {
          name: 'Upper Band',
          type: 'line',
          data: series.map((s) => s.upperConfidenceHours),
          lineStyle: { color: '#38BDF8', width: 1, type: 'dotted', opacity: 0.6 },
          showSymbol: false,
        },
        {
          name: 'Predicted Wait (h)',
          type: 'line',
          smooth: true,
          data: series.map((s) => s.predictedWaitHours),
          lineStyle: { color: '#F59E0B', width: 2.5 },
          itemStyle: { color: '#F59E0B' },
        },
        {
          name: 'Lower Band',
          type: 'line',
          data: series.map((s) => s.lowerConfidenceHours),
          lineStyle: { color: '#38BDF8', width: 1, type: 'dotted', opacity: 0.6 },
          showSymbol: false,
        },
      ],
    };
  }, [selectedForecast]);

  // 3. 5-Pillar Risk Contribution Chart
  const riskBarOption = useMemo<EChartsOption>(() => {
    const comp = riskData?.components ?? {
      geopolitical: 68,
      chokepoint: 62,
      supply: 45,
      demand: 50,
      weather: 32,
    };
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0B1220',
        borderColor: '#203247',
        textStyle: { color: '#E2E8F0', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      grid: { left: 95, right: 24, top: 12, bottom: 22 },
      xAxis: {
        type: 'value',
        max: 100,
        splitLine: { lineStyle: { color: '#203247', type: 'dashed' } },
        axisLabel: { color: '#94A3B8', fontSize: 9, fontFamily: 'JetBrains Mono' },
      },
      yAxis: {
        type: 'category',
        data: ['Weather (12%)', 'Demand (14%)', 'Supply (20%)', 'Chokepoint (26%)', 'Geopolitical (28%)'],
        axisLine: { lineStyle: { color: '#203247' } },
        axisLabel: { color: '#E2E8F0', fontSize: 10, fontFamily: 'JetBrains Mono' },
      },
      series: [
        {
          type: 'bar',
          data: [
            { value: comp.weather, itemStyle: { color: '#38BDF8' } },
            { value: comp.demand, itemStyle: { color: '#14B8A6' } },
            { value: comp.supply, itemStyle: { color: '#F59E0B' } },
            { value: comp.chokepoint, itemStyle: { color: '#F59E0B' } },
            { value: comp.geopolitical, itemStyle: { color: '#EF4444' } },
          ],
          barWidth: 14,
          borderRadius: [0, 3, 3, 0],
        },
      ],
    };
  }, [riskData]);

  // 4. Supply-Flow Sankey Diagram from IMPORT_DEPENDENCY
  const sankeyOption = useMemo<EChartsOption>(() => {
    const origins = ['Middle East', 'Russia', 'West Africa', 'Americas'];
    const dests = IMPORT_DEPENDENCY.map((d) => d.region);
    const nodes = [...origins, ...dests].map((name) => ({ name }));
    const links = IMPORT_DEPENDENCY.flatMap((d) => [
      { source: 'Middle East', target: d.region, value: d.middleEast },
      { source: 'Russia', target: d.region, value: d.russia },
      { source: 'West Africa', target: d.region, value: d.westAfrica },
      { source: 'Americas', target: d.region, value: d.americas },
    ]).filter((l) => l.value > 0);

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: '#0B1220',
        borderColor: '#203247',
        textStyle: { color: '#E2E8F0', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      series: [
        {
          type: 'sankey',
          layout: 'none',
          emphasis: { focus: 'adjacency' },
          data: nodes,
          links,
          label: { color: '#E2E8F0', fontFamily: 'JetBrains Mono', fontSize: 10 },
          lineStyle: { color: 'gradient', curveness: 0.5, opacity: 0.45 },
          itemStyle: { borderColor: '#203247', borderWidth: 1 },
        },
      ],
    };
  }, []);

  return (
    <section
      aria-label="Analytics Workspace"
      className={`shrink-0 border-t border-[#203247] bg-[#0B1220] flex flex-col transition-all duration-200 z-30 ${
        open ? 'h-72' : 'h-9'
      }`}
    >
      {/* Dock Header Bar */}
      <div className="h-9 px-3 flex items-center justify-between border-b border-[#203247]/70 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto">
          {DOCK_TABS.map(({ id, label, icon: Icon }) => {
            const active = open && activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#101B2D] text-[#38BDF8] border border-[#203247]'
                    : 'text-[#94A3B8] hover:text-[#E2E8F0]'
                }`}
              >
                <Icon size={11} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={toggleOpen}
          aria-label={open ? 'Collapse analytics dock' : 'Expand analytics dock'}
          className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#101B2D] shrink-0"
        >
          <span>{open ? 'COLLAPSE' : 'EXPAND ANALYTICS'}</span>
          {open ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
        </button>
      </div>

      {/* Dock Body */}
      {open && (
        <div className="flex-1 p-3 overflow-hidden">
          {activeTab === 'markets' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 h-full">
              <div className="lg:col-span-2 bg-[#050A12] border border-[#203247] rounded p-2.5 flex flex-col">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#94A3B8] mb-1">
                  <span>BENCHMARK CRUDE FUTURES (LIVE TICK SERIES)</span>
                  {impact && (
                    <span className="text-[#F59E0B]">
                      SCENARIO BRENT: ${impact.brentPrice.toFixed(2)} (+${impact.brentDelta.toFixed(2)})
                    </span>
                  )}
                </div>
                <div className="flex-1 min-h-0">
                  <EChartBox option={marketOption} />
                </div>
              </div>
              <div className="bg-[#050A12] border border-[#203247] rounded p-2.5 flex flex-col">
                <div className="text-[10px] font-mono text-[#94A3B8] mb-1">
                  REFINERY CRACK SPREADS ($/BBL)
                </div>
                <div className="flex-1 min-h-0">
                  <EChartBox option={crackOption} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'forecasts' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 h-full">
              <div className="lg:col-span-2 bg-[#050A12] border border-[#203247] rounded p-2.5 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-mono text-[#94A3B8]">
                    ML CHOKEPOINT QUEUE FORECAST (7-DAY CONFIDENCE BANDS)
                  </span>
                  <div className="flex items-center gap-1">
                    {forecasts.map((f) => (
                      <button
                        key={f.chokepointId}
                        onClick={() => setSelectedCpId(f.chokepointId)}
                        className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase border ${
                          selectedForecast?.chokepointId === f.chokepointId
                            ? 'bg-[#101B2D] border-[#38BDF8] text-[#38BDF8]'
                            : 'border-[#203247] text-[#94A3B8]'
                        }`}
                      >
                        {f.chokepointId}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex-1 min-h-0">
                  <EChartBox option={forecastOption} />
                </div>
              </div>
              <div className="bg-[#050A12] border border-[#203247] rounded p-3 flex flex-col justify-between text-[11px] font-mono">
                <div>
                  <div className="text-[10px] text-[#38BDF8] uppercase tracking-wider mb-2">
                    {selectedForecast?.chokepointName ?? 'Chokepoint Forecast'}
                  </div>
                  <div className="space-y-1.5 text-[#94A3B8]">
                    <div className="flex justify-between">
                      <span>Current Queue:</span>
                      <span className="text-[#E2E8F0]">{selectedForecast?.currentQueue ?? '--'} vessels</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Disruption Prob:</span>
                      <span className="text-[#F59E0B]">
                        {selectedForecast ? `${Math.round(selectedForecast.disruptionProbability * 100)}%` : '--'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Throughput at Risk:</span>
                      <span className="text-[#EF4444]">
                        {selectedForecast?.throughputAtRiskMbbd ?? '--'} Mbbl/d
                      </span>
                    </div>
                  </div>
                </div>
                {selectedForecast?.alternativeRoute && (
                  <div className="p-2 rounded bg-[#101B2D] border border-[#203247] text-[10px]">
                    <div className="text-[#14B8A6] font-semibold">ALTERNATIVE ROUTE</div>
                    <div className="text-[#E2E8F0] mt-0.5">{selectedForecast.alternativeRoute}</div>
                    <div className="text-[#94A3B8] mt-0.5">
                      +{selectedForecast.rerouteDelayDays}d transit penalty
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'risk' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 h-full">
              <div className="lg:col-span-2 bg-[#050A12] border border-[#203247] rounded p-2.5 flex flex-col">
                <div className="flex items-center justify-between text-[10px] font-mono text-[#94A3B8] mb-1">
                  <span>5-PILLAR COMPOSITE RISK INDEX (ML MODEL OUTPUT)</span>
                  <span className="text-[#14B8A6]">
                    SCORE: {riskData?.globalRiskScore?.toFixed(1) ?? '--'}/100
                  </span>
                </div>
                <div className="flex-1 min-h-0">
                  <EChartBox option={riskBarOption} />
                </div>
              </div>
              <div className="bg-[#050A12] border border-[#203247] rounded p-2.5 overflow-y-auto">
                <div className="text-[10px] font-mono text-[#94A3B8] uppercase mb-2">
                  TOP RISK DRIVERS
                </div>
                <div className="space-y-1.5">
                  {(riskData?.topDrivers ?? []).map((d, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded bg-[#101B2D] border border-[#203247] text-[10px] font-mono"
                    >
                      <div className="flex justify-between text-[#E2E8F0] font-semibold">
                        <span>{d.name}</span>
                        <span className="text-[#F59E0B]">+{d.impactPoints} pts</span>
                      </div>
                      <div className="text-[#94A3B8] mt-0.5 leading-snug">{d.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'fleet' && (
            <FleetIntelligenceView vessels={vessels} onSelectVessel={onSelectVessel} />
          )}

          {activeTab === 'supply' && (
            <div className="bg-[#050A12] border border-[#203247] rounded p-2.5 h-full flex flex-col">
              <div className="text-[10px] font-mono text-[#94A3B8] mb-1">
                GLOBAL CRUDE IMPORT DEPENDENCY FLOWS (SANKEY — DEMONSTRATION DATA)
              </div>
              <div className="flex-1 min-h-0">
                <EChartBox option={sankeyOption} />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
