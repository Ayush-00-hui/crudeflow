// ============================================================
// MarketsWorkspace.tsx — Institutional Energy Markets Terminal
// Unit-accurate display (USD/bbl, USD/MMBtu, BDTI index pts)
// ============================================================

import { useMemo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { EChartsOption } from 'echarts';
import type { CommodityPrice, ScenarioShock } from '../types';
import type { ScenarioImpact } from '../hooks/useScenarioSimulator';
import { EChartBox } from '../components/charts/EChartBox';
import { DataSourceBadge } from '../components/ui/DataSourceBadge';
import { CRACK_SPREAD_HISTORY } from '../data/mockRefinery';
import { formatPct } from '../utils/formatters';

interface MarketsWorkspaceProps {
  commodities: CommodityPrice[];
  activeScenario: ScenarioShock | null;
  impact: ScenarioImpact | null;
  isLiveBackend: boolean;
}

export default function MarketsWorkspace({
  commodities,
  activeScenario,
  impact,
  isLiveBackend,
}: MarketsWorkspaceProps) {
  const priceSeriesOption = useMemo<EChartsOption>(() => {
    const brent = commodities.find((c) => c.id === 'brent');
    const wti = commodities.find((c) => c.id === 'wti');
    const dubai = commodities.find((c) => c.id === 'dubai');
    const len = brent?.history.length ?? 0;
    const xAxis = Array.from({ length: len }, (_, i) => `Tick ${i + 1}`);

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#070D15',
        borderColor: '#223548',
        textStyle: { color: '#F0F4F8', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      legend: {
        data: ['Brent Crude ($/bbl)', 'WTI Crude ($/bbl)', 'Dubai Fateh ($/bbl)'],
        textStyle: { color: '#A0B0C3', fontFamily: 'JetBrains Mono', fontSize: 11 },
        top: 0,
      },
      dataZoom: [{ type: 'inside' }],
      grid: { left: 50, right: 20, top: 34, bottom: 28 },
      xAxis: {
        type: 'category',
        data: xAxis,
        axisLine: { lineStyle: { color: '#223548' } },
        axisLabel: { color: '#718096', fontSize: 10, fontFamily: 'JetBrains Mono' },
      },
      yAxis: {
        type: 'value',
        scale: true,
        splitLine: { lineStyle: { color: '#182737', type: 'dashed' } },
        axisLabel: {
          color: '#A0B0C3',
          fontSize: 10,
          fontFamily: 'JetBrains Mono',
          formatter: '${value}',
        },
      },
      series: [
        {
          name: 'Brent Crude ($/bbl)',
          type: 'line',
          smooth: true,
          showSymbol: false,
          data: brent?.history ?? [],
          lineStyle: { color: '#D4AB62', width: 2.5 },
          areaStyle: { color: 'rgba(212, 171, 98, 0.10)' },
        },
        {
          name: 'WTI Crude ($/bbl)',
          type: 'line',
          smooth: true,
          showSymbol: false,
          data: wti?.history ?? [],
          lineStyle: { color: '#38C8EC', width: 2 },
        },
        {
          name: 'Dubai Fateh ($/bbl)',
          type: 'line',
          smooth: true,
          showSymbol: false,
          data: dubai?.history ?? [],
          lineStyle: { color: '#2DD4BF', width: 1.75, type: 'dashed' },
        },
      ],
    };
  }, [commodities]);

  const crackOption = useMemo<EChartsOption>(() => {
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#070D15',
        borderColor: '#223548',
        textStyle: { color: '#F0F4F8', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      legend: {
        data: ['Gasoline', 'Diesel', 'Jet Fuel'],
        textStyle: { color: '#A0B0C3', fontFamily: 'JetBrains Mono', fontSize: 11 },
        top: 0,
      },
      grid: { left: 46, right: 16, top: 32, bottom: 26 },
      xAxis: {
        type: 'category',
        data: CRACK_SPREAD_HISTORY.map((d) => d.date),
        axisLine: { lineStyle: { color: '#223548' } },
        axisLabel: { color: '#718096', fontSize: 10, fontFamily: 'JetBrains Mono' },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#182737', type: 'dashed' } },
        axisLabel: { color: '#A0B0C3', fontSize: 10, fontFamily: 'JetBrains Mono' },
      },
      series: [
        { name: 'Gasoline', type: 'bar', data: CRACK_SPREAD_HISTORY.map((d) => d.gasoline), itemStyle: { color: '#34D399' } },
        { name: 'Diesel', type: 'bar', data: CRACK_SPREAD_HISTORY.map((d) => d.diesel), itemStyle: { color: '#F6B94B' } },
        { name: 'Jet Fuel', type: 'bar', data: CRACK_SPREAD_HISTORY.map((d) => d.jetFuel), itemStyle: { color: '#38C8EC' } },
      ],
    };
  }, []);

  return (
    <div className="h-full flex flex-col p-4 md:p-6 gap-4 overflow-y-auto bg-[#03070D]">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2.5">
            <TrendingUp size={18} className="text-[#D4AB62]" />
            <h1 className="font-display text-lg font-bold text-[#F0F4F8]">
              Energy Markets Terminal
            </h1>
            <DataSourceBadge mode={isLiveBackend ? 'backend-sim' : 'offline-demo'} />
          </div>
          <p className="text-xs text-[#A0B0C3] mt-1">
            Tick-based commodity benchmarks with unit-accurate pricing (USD/bbl, USD/MMBtu, BDTI index points).
          </p>
        </div>

        {activeScenario && impact && (
          <div className="px-3 py-1.5 rounded bg-[#111E2C] border border-[#F6B94B]/40 text-xs font-mono text-[#F6B94B]">
            Scenario {activeScenario.shortName}: Brent ${impact.brentPrice.toFixed(2)} (+${impact.brentDelta.toFixed(2)})
          </div>
        )}
      </div>

      {/* Commodity Comparison Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 shrink-0">
        {commodities.map((c) => {
          const isUp = c.changePct >= 0;
          const color = isUp ? '#34D399' : '#F45B69';
          const Icon = isUp ? TrendingUp : TrendingDown;
          const formattedPrice =
            c.id === 'bdti' ? `${c.price.toFixed(0)}` : `$${c.price.toFixed(2)}`;
          return (
            <div
              key={c.id}
              className="rounded bg-[#0C1521] border border-[#223548] p-3 flex flex-col justify-between"
            >
              <div className="text-[11px] font-mono uppercase text-[#A0B0C3]">
                {c.label}
              </div>
              <div className="text-lg font-mono font-bold text-[#F0F4F8] tabular-nums mt-1">
                {formattedPrice}
                <span className="text-xs text-[#718096] font-normal ml-1">{c.unit}</span>
              </div>
              <div className="flex items-center gap-1 mt-1 text-xs font-mono" style={{ color }}>
                <Icon size={12} />
                <span>{formatPct(c.changePct)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-[280px]">
        <div className="lg:col-span-2 rounded border border-[#223548] bg-[#0C1521] p-4 flex flex-col">
          <div className="text-xs font-mono uppercase tracking-wider text-[#A0B0C3] mb-2">
            Crude Benchmark Tick History (Scroll to Zoom)
          </div>
          <div className="flex-1 min-h-0">
            <EChartBox option={priceSeriesOption} />
          </div>
        </div>

        <div className="rounded border border-[#223548] bg-[#0C1521] p-4 flex flex-col">
          <div className="text-xs font-mono uppercase tracking-wider text-[#A0B0C3] mb-2">
            Refinery Crack Spreads ($/bbl — Demo)
          </div>
          <div className="flex-1 min-h-0">
            <EChartBox option={crackOption} />
          </div>
        </div>
      </div>
    </div>
  );
}
