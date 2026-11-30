// ============================================================
// ChokepointWorkspace.tsx — Dedicated 5-Strait Intelligence View
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import { Anchor, Crosshair } from 'lucide-react';
import type { EChartsOption } from 'echarts';
import type { Chokepoint, ChokepointForecast } from '../types';
import { mlClient } from '../services/mlClient';
import { EChartBox } from '../components/charts/EChartBox';
import { MetricTile } from '../components/ui/MetricTile';
import { DataSourceBadge } from '../components/ui/DataSourceBadge';
import { useAppStore } from '../stores/useAppStore';

interface ChokepointWorkspaceProps {
  chokepoints: Chokepoint[];
  isLiveBackend: boolean;
  onSelectChokepoint: (cp: Chokepoint) => void;
}

export default function ChokepointWorkspace({
  chokepoints,
  isLiveBackend,
  onSelectChokepoint,
}: ChokepointWorkspaceProps) {
  const [forecasts, setForecasts] = useState<ChokepointForecast[]>([]);
  const [selectedId, setSelectedId] = useState<string>('hormuz');

  const flyTo = useAppStore((s) => s.flyTo);
  const setActiveSection = useAppStore((s) => s.setActiveSection);

  useEffect(() => {
    mlClient.getAllForecasts(7).then(setForecasts).catch(() => {});
  }, []);

  const activeForecast = useMemo(
    () => forecasts.find((f) => f.chokepointId === selectedId) ?? forecasts[0],
    [forecasts, selectedId]
  );

  const forecastChartOption = useMemo<EChartsOption>(() => {
    const series = activeForecast?.forecastSeries ?? [];
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#070D15',
        borderColor: '#223548',
        textStyle: { color: '#F0F4F8', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      legend: {
        data: ['Predicted Wait (h)', 'Upper Band', 'Lower Band'],
        textStyle: { color: '#A0B0C3', fontFamily: 'JetBrains Mono', fontSize: 11 },
        top: 0,
      },
      grid: { left: 48, right: 20, top: 32, bottom: 28 },
      xAxis: {
        type: 'category',
        data: series.map((s) => s.date),
        axisLine: { lineStyle: { color: '#223548' } },
        axisLabel: { color: '#A0B0C3', fontSize: 10, fontFamily: 'JetBrains Mono' },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#182737', type: 'dashed' } },
        axisLabel: {
          color: '#A0B0C3',
          fontSize: 10,
          fontFamily: 'JetBrains Mono',
          formatter: '{value}h',
        },
      },
      series: [
        {
          name: 'Upper Band',
          type: 'line',
          data: series.map((s) => s.upperConfidenceHours),
          lineStyle: { color: '#38C8EC', width: 1, type: 'dotted' },
          showSymbol: false,
        },
        {
          name: 'Predicted Wait (h)',
          type: 'line',
          smooth: true,
          data: series.map((s) => s.predictedWaitHours),
          lineStyle: { color: '#F6B94B', width: 2.5 },
          itemStyle: { color: '#F6B94B' },
        },
        {
          name: 'Lower Band',
          type: 'line',
          data: series.map((s) => s.lowerConfidenceHours),
          lineStyle: { color: '#38C8EC', width: 1, type: 'dotted' },
          showSymbol: false,
        },
      ],
    };
  }, [activeForecast]);

  const totalThroughput = chokepoints.reduce((acc, c) => acc + c.dailyThroughputMbbd, 0);
  const totalQueue = chokepoints.reduce((acc, c) => acc + c.vesselQueueCount, 0);

  return (
    <div className="h-full flex flex-col p-4 md:p-6 gap-4 overflow-y-auto bg-[#03070D]">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2.5">
            <Anchor size={18} className="text-[#38C8EC]" />
            <h1 className="font-display text-lg font-bold text-[#F0F4F8]">
              Chokepoint Intelligence
            </h1>
            <DataSourceBadge mode={isLiveBackend ? 'backend-sim' : 'offline-demo'} />
          </div>
          <p className="text-xs text-[#A0B0C3] mt-1">
            Live queue telemetry, daily crude throughput, and Ridge-regression congestion forecasts.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <MetricTile label="Monitored Straits" value={chokepoints.length} />
        <MetricTile
          label="Combined Throughput"
          value={`${totalThroughput.toFixed(1)} Mbbl/d`}
          accent="#D4AB62"
        />
        <MetricTile label="Active Vessel Queue" value={totalQueue} accent="#38C8EC" />
        <MetricTile
          label="Critical Chokepoints"
          value={chokepoints.filter((c) => c.riskLevel === 'critical').length}
          accent="#F45B69"
        />
      </div>

      {/* Comparison Table */}
      <div className="rounded border border-[#223548] bg-[#0C1521] overflow-x-auto shrink-0">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-[#070D15] border-b border-[#223548] font-mono text-[11px] uppercase text-[#A0B0C3]">
            <tr>
              <th className="py-2.5 px-3">Chokepoint</th>
              <th className="py-2.5 px-3">Throughput</th>
              <th className="py-2.5 px-3">Queue</th>
              <th className="py-2.5 px-3">Avg Wait</th>
              <th className="py-2.5 px-3">Risk Score</th>
              <th className="py-2.5 px-3 text-right">Focus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#182737]">
            {chokepoints.map((cp) => {
              const color =
                cp.riskLevel === 'critical'
                  ? '#F45B69'
                  : cp.riskLevel === 'elevated'
                  ? '#F6B94B'
                  : '#34D399';
              return (
                <tr
                  key={cp.id}
                  onClick={() => setSelectedId(cp.id)}
                  className={`cursor-pointer transition-colors ${
                    selectedId === cp.id ? 'bg-[#111E2C]' : 'hover:bg-[#111E2C]/60'
                  }`}
                >
                  <td className="py-2.5 px-3 font-semibold text-[#F0F4F8]">{cp.name}</td>
                  <td className="py-2.5 px-3 font-mono text-[#D4AB62]">
                    {cp.dailyThroughputMbbd.toFixed(1)} Mbbl/d
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[#F0F4F8]">
                    {cp.vesselQueueCount} vessels
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[#A0B0C3]">
                    {cp.avgWaitTimeHours.toFixed(1)}h
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold" style={{ color }}>
                    {cp.disruptionRiskScore}/100 ({cp.riskLevel})
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSection('overview');
                        flyTo(cp.lat, cp.lon, 1.65);
                        onSelectChokepoint(cp);
                      }}
                      className="p-1.5 rounded bg-[#111E2C] border border-[#223548] text-[#38C8EC] hover:border-[#38C8EC]"
                      title="Focus on 3D globe"
                    >
                      <Crosshair size={13} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Forecast Chart */}
      <div className="flex-1 min-h-[260px] rounded border border-[#223548] bg-[#0C1521] p-4 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono uppercase tracking-wider text-[#A0B0C3]">
            7-Day Queue Wait Forecast — {activeForecast?.chokepointName ?? selectedId}
          </span>
          <DataSourceBadge mode="ml-model" />
        </div>
        <div className="flex-1 min-h-0">
          <EChartBox option={forecastChartOption} />
        </div>
      </div>
    </div>
  );
}
