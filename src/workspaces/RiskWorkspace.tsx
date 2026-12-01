// ============================================================
// RiskWorkspace.tsx — Dedicated 5-Pillar Global Risk Intelligence
// Preserves backend 5-pillar model & weights (28/26/20/14/12%)
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type { EChartsOption } from 'echarts';
import type { RiskScoreBreakdown, ScenarioShock } from '../types';
import { mlClient } from '../services/mlClient';
import { EChartBox } from '../components/charts/EChartBox';
import { MetricTile } from '../components/ui/MetricTile';
import { DataSourceBadge } from '../components/ui/DataSourceBadge';

interface RiskWorkspaceProps {
  globalRiskScore: number;
  activeScenario: ScenarioShock | null;
}

export default function RiskWorkspace({
  globalRiskScore,
  activeScenario,
}: RiskWorkspaceProps) {
  const [breakdown, setBreakdown] = useState<RiskScoreBreakdown | null>(null);

  useEffect(() => {
    mlClient
      .getRiskScoreBreakdown()
      .then((res) => {
        if (res && typeof res === 'object' && res.components && typeof res.globalRiskScore === 'number') {
          setBreakdown(res);
        }
      })
      .catch(() => {});
  }, []);

  const pillarOption = useMemo<EChartsOption>(() => {
    const c = breakdown?.components ?? {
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
        backgroundColor: '#070D15',
        borderColor: '#223548',
        textStyle: { color: '#F0F4F8', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      grid: { left: 130, right: 24, top: 16, bottom: 26 },
      xAxis: {
        type: 'value',
        max: 100,
        splitLine: { lineStyle: { color: '#182737', type: 'dashed' } },
        axisLabel: { color: '#A0B0C3', fontSize: 10, fontFamily: 'JetBrains Mono' },
      },
      yAxis: {
        type: 'category',
        data: [
          'Weather (12%)',
          'Demand (14%)',
          'Supply (20%)',
          'Chokepoint (26%)',
          'Geopolitical (28%)',
        ],
        axisLine: { lineStyle: { color: '#223548' } },
        axisLabel: { color: '#F0F4F8', fontSize: 11, fontFamily: 'JetBrains Mono' },
      },
      series: [
        {
          type: 'bar',
          barWidth: 18,
          data: [
            { value: c.weather, itemStyle: { color: '#38C8EC' } },
            { value: c.demand, itemStyle: { color: '#2DD4BF' } },
            { value: c.supply, itemStyle: { color: '#F6B94B' } },
            { value: c.chokepoint, itemStyle: { color: '#F6B94B' } },
            { value: c.geopolitical, itemStyle: { color: '#F45B69' } },
          ],
          borderRadius: [0, 4, 4, 0],
        },
      ],
    };
  }, [breakdown]);

  const trendOption = useMemo<EChartsOption>(() => {
    const series = breakdown?.historicalTrend ?? [];
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#070D15',
        borderColor: '#223548',
        textStyle: { color: '#F0F4F8', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      grid: { left: 44, right: 16, top: 20, bottom: 26 },
      xAxis: {
        type: 'category',
        data: series.map((p) => p.date),
        axisLine: { lineStyle: { color: '#223548' } },
        axisLabel: { color: '#718096', fontSize: 10, fontFamily: 'JetBrains Mono' },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        splitLine: { lineStyle: { color: '#182737', type: 'dashed' } },
        axisLabel: { color: '#A0B0C3', fontSize: 10, fontFamily: 'JetBrains Mono' },
      },
      series: [
        {
          name: 'Composite Risk',
          type: 'line',
          smooth: true,
          data: series.map((p) => p.score),
          lineStyle: { color: '#F45B69', width: 2.5 },
          areaStyle: { color: 'rgba(244, 91, 105, 0.12)' },
        },
      ],
    };
  }, [breakdown]);

  const score = Number(breakdown?.globalRiskScore ?? globalRiskScore ?? 0);
  const riskColor =
    score >= 70 ? '#F45B69' : score >= 45 ? '#F6B94B' : '#34D399';

  return (
    <div className="h-full flex flex-col p-4 md:p-6 gap-4 overflow-y-auto bg-[#03070D]">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2.5">
            <ShieldAlert size={18} className="text-[#F45B69]" />
            <h1 className="font-display text-lg font-bold text-[#F0F4F8]">
              Global Supply Disruption Risk Intelligence
            </h1>
            <DataSourceBadge mode="ml-model" />
          </div>
          <p className="text-xs text-[#A0B0C3] mt-1">
            Five-pillar composite index (Geopolitical 28%, Chokepoint 26%, Supply 20%, Demand 14%, Weather 12%).
          </p>
        </div>

        {activeScenario && (
          <div className="px-3 py-1.5 rounded bg-[#111E2C] border border-[#F6B94B]/40 text-xs font-mono text-[#F6B94B]">
            Active Scenario: {activeScenario.shortName}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <MetricTile
          label="Composite Risk Score"
          value={`${score.toFixed(1)} / 100`}
          accent={riskColor}
          sublabel={breakdown?.riskLevel?.toUpperCase() ?? 'LIVE'}
        />
        <MetricTile
          label="Model Confidence"
          value={breakdown ? `${Math.round(breakdown.confidence * 100)}%` : '88%'}
          accent="#38C8EC"
          sublabel="Ensemble evaluation"
        />
        <MetricTile
          label="Geopolitical Pillar"
          value={breakdown?.components?.geopolitical ?? '--'}
          accent="#F45B69"
          sublabel="28% index weight"
        />
        <MetricTile
          label="Chokepoint Pillar"
          value={breakdown?.components?.chokepoint ?? '--'}
          accent="#F6B94B"
          sublabel="26% index weight"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-[260px]">
        <div className="rounded border border-[#223548] bg-[#0C1521] p-4 flex flex-col">
          <div className="text-xs font-mono uppercase tracking-wider text-[#A0B0C3] mb-2">
            5-Pillar Weighted Contribution
          </div>
          <div className="flex-1 min-h-0">
            <EChartBox option={pillarOption} />
          </div>
        </div>

        <div className="rounded border border-[#223548] bg-[#0C1521] p-4 flex flex-col">
          <div className="text-xs font-mono uppercase tracking-wider text-[#A0B0C3] mb-2">
            Historical Composite Risk Trend
          </div>
          <div className="flex-1 min-h-0">
            <EChartBox option={trendOption} />
          </div>
        </div>
      </div>

      {/* Top Drivers */}
      <div className="rounded border border-[#223548] bg-[#0C1521] p-4 shrink-0">
        <div className="text-xs font-mono uppercase tracking-wider text-[#A0B0C3] mb-3">
          Top Model-Attributed Risk Drivers
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(Array.isArray(breakdown?.topDrivers) ? breakdown.topDrivers : []).map((d, i) => (
            <div
              key={i}
              className="p-3 rounded bg-[#070D15] border border-[#223548]"
            >
              <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#F0F4F8]">
                <span>{d.name}</span>
                <span className="text-[#F6B94B]">+{d.impactPoints} pts</span>
              </div>
              <p className="text-xs text-[#A0B0C3] mt-1.5 leading-relaxed">
                {d.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
