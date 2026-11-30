// ============================================================
// AnalyticsPanel — Tabbed refinery & market analytics view
// ============================================================

import { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, PieChart, Anchor, BrainCircuit } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  REGIONAL_INVENTORIES,
  CRACK_SPREAD_HISTORY,
  IMPORT_DEPENDENCY,
  FREIGHT_RATE_HISTORY,
} from '../../data/mockRefinery';
import type { ScenarioImpact } from '../../hooks/useScenarioSimulator';
import type { RiskScoreBreakdown } from '../../types';
import { mlClient } from '../../services/mlClient';

type Tab = 'risk' | 'inventory' | 'cracks' | 'imports' | 'freight';

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ size: number }> }[] = [
  { id: 'risk', label: 'ML Risk', icon: BrainCircuit },
  { id: 'inventory', label: 'Inventory', icon: BarChart2 },
  { id: 'cracks', label: 'Crack Spreads', icon: TrendingUp },
  { id: 'imports', label: 'Import Mix', icon: PieChart },
  { id: 'freight', label: 'Freight', icon: Anchor },
];

const CHART_COLORS = {
  brent: '#06b6d4',
  gasoline: '#10b981',
  diesel: '#f59e0b',
  jetFuel: '#8b5cf6',
  vlcc: '#06b6d4',
  suezmax: '#10b981',
  aframax: '#f59e0b',
  middleEast: '#ef4444',
  russia: '#f59e0b',
  westAfrica: '#10b981',
  americas: '#3b82f6',
  other: '#6b7280',
};

const tooltipStyle = {
  backgroundColor: '#0d0d14',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '6px',
  fontSize: '10px',
  fontFamily: "'JetBrains Mono', monospace",
  color: '#e4e4e7',
};

function RiskBreakdownView({ impact }: { impact: ScenarioImpact | null }) {
  const [data, setData] = useState<RiskScoreBreakdown | null>(null);

  useEffect(() => {
    mlClient
      .getRiskScoreBreakdown()
      .then(setData)
      .catch(() => setData(null));
  }, [impact]);

  const effectiveScore = data
    ? impact
      ? Math.min(100, Math.round(data.globalRiskScore + impact.brentDelta * 0.9))
      : Math.round(data.globalRiskScore)
    : 61;

  const pillarData = data
    ? [
        { name: 'Geopolitical', score: data.components.geopolitical, fill: '#ef4444' },
        { name: 'Chokepoints', score: data.components.chokepoint, fill: '#f59e0b' },
        { name: 'Supply Tightness', score: data.components.supply, fill: '#06b6d4' },
        { name: 'Refining Demand', score: data.components.demand, fill: '#10b981' },
        { name: 'Weather Hazards', score: data.components.weather, fill: '#8b5cf6' },
      ]
    : [
        { name: 'Geopolitical', score: 96, fill: '#ef4444' },
        { name: 'Chokepoints', score: 55, fill: '#f59e0b' },
        { name: 'Supply Tightness', score: 38, fill: '#06b6d4' },
        { name: 'Refining Demand', score: 50, fill: '#10b981' },
        { name: 'Weather Hazards', score: 43, fill: '#8b5cf6' },
      ];

  const trendData = data?.historicalTrend ?? [
    { date: '11-10', score: 48 },
    { date: '11-13', score: 52 },
    { date: '11-16', score: 55 },
    { date: '11-19', score: 58 },
    { date: '11-23', score: effectiveScore },
  ];

  const drivers = data?.topDrivers ?? [
    { name: 'Bab el-Mandeb Rerouting', impactPoints: 14.2, category: 'GEOPOLITICAL', description: '78% tanker diversion via Cape of Good Hope.' },
    { name: 'Shadow Fleet AIS Spoofing', impactPoints: 8.5, category: 'AIS', description: 'Active transponder dark clusters in Baltic & Gulf of Oman.' },
    { name: 'BDTI Freight War Premium', impactPoints: 6.4, category: 'FREIGHT', description: 'Heightened insurance surcharges across Persian Gulf.' },
  ];

  return (
    <div className="h-full flex flex-col gap-2.5 overflow-y-auto pr-1">
      {/* Hero Index Score */}
      <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/3 border border-white/5">
        <div>
          <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest block">Global Supply Disruption Index</span>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className={`text-xl font-mono font-black ${
              effectiveScore >= 70 ? 'text-red-400' : effectiveScore >= 50 ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {effectiveScore} <span className="text-xs font-normal text-zinc-500">/ 100</span>
            </span>
            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-bold ${
              effectiveScore >= 70 ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
              effectiveScore >= 50 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
              'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {effectiveScore >= 70 ? 'CRITICAL' : effectiveScore >= 50 ? 'ELEVATED' : 'NORMAL'}
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[8px] font-mono text-zinc-500 block">MODEL CONFIDENCE</span>
          <span className="text-xs font-mono font-bold text-cyan-400">94.2%</span>
        </div>
      </div>

      {/* 5-Pillar Breakdown */}
      <div>
        <div className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest mb-1">5-Pillar Orthogonal Risk Breakdown</div>
        <ResponsiveContainer width="100%" height={110}>
          <BarChart data={pillarData} layout="vertical" margin={{ top: 2, right: 10, bottom: 2, left: 70 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 7, fontFamily: 'monospace', fill: '#52525b' }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 8, fontFamily: 'monospace', fill: '#a1a1aa' }} width={68} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${Number(v)} / 100 pts`]} />
            <Bar dataKey="score" radius={[0, 2, 2, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 14-Day Trajectory */}
      <div>
        <div className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest mb-1">14-Day Disruption Trend</div>
        <ResponsiveContainer width="100%" height={75}>
          <LineChart data={trendData} margin={{ top: 5, right: 5, bottom: 2, left: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 7, fontFamily: 'monospace', fill: '#52525b' }} />
            <YAxis domain={[30, 100]} tick={{ fontSize: 7, fontFamily: 'monospace', fill: '#52525b' }} width={25} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="score" stroke="#06b6d4" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Top Risk Drivers */}
      <div>
        <div className="text-[8px] font-mono text-zinc-500 uppercase tracking-widest mb-1">Key Attributed Drivers</div>
        <div className="space-y-1">
          {drivers.map((d, i) => (
            <div key={i} className="p-1.5 rounded bg-white/2 border border-white/5 flex items-start justify-between gap-1">
              <div>
                <span className="text-[9px] font-mono font-semibold text-zinc-300 block">{d.name}</span>
                <span className="text-[8px] text-zinc-500 leading-tight block">{d.description}</span>
              </div>
              <span className="text-[9px] font-mono font-bold text-amber-400 shrink-0">+{d.impactPoints} pts</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InventoryView() {
  return (
    <div className="h-full flex flex-col gap-3">
      <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Regional Crude Stocks (Mmbbl)</div>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={REGIONAL_INVENTORIES} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
          <XAxis dataKey="region" tick={{ fontSize: 8, fontFamily: 'monospace', fill: '#52525b' }} />
          <YAxis tick={{ fontSize: 8, fontFamily: 'monospace', fill: '#52525b' }} width={35} />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="currentMmbbl" name="Current (Mmbbl)" fill="#06b6d4" fillOpacity={0.8} radius={[2, 2, 0, 0]} />
          <Bar dataKey="capacityMmbbl" name="Capacity (Mmbbl)" fill="rgba(255,255,255,0.08)" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-1 gap-1 overflow-y-auto flex-1">
        {REGIONAL_INVENTORIES.map(inv => (
          <div key={inv.region} className="flex items-center justify-between py-1.5 px-2 rounded bg-white/2 border border-white/4">
            <span className="text-[9px] font-mono text-zinc-400">{inv.region}</span>
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-mono text-zinc-500">{inv.daysOfSupply.toFixed(0)}d supply</span>
              <span className={`text-[9px] font-mono font-bold ${inv.changeWoW >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {inv.changeWoW >= 0 ? '+' : ''}{inv.changeWoW.toFixed(1)}% WoW
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CrackSpreadView({ impact }: { impact: ScenarioImpact | null }) {
  const data = impact
    ? CRACK_SPREAD_HISTORY.map(d => ({
        ...d,
        gasoline: d.gasoline * (impact.freightMultiplier * 0.3 + 0.7),
        diesel: d.diesel * (impact.freightMultiplier * 0.4 + 0.6),
        jetFuel: d.jetFuel * (impact.freightMultiplier * 0.35 + 0.65),
      }))
    : CRACK_SPREAD_HISTORY;

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Refined Product Crack Spreads ($/bbl)</div>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
          <defs>
            {['gasoline', 'diesel', 'jetFuel'].map(key => (
              <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS[key as keyof typeof CHART_COLORS]} stopOpacity={0.3} />
                <stop offset="95%" stopColor={CHART_COLORS[key as keyof typeof CHART_COLORS]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 8, fontFamily: 'monospace', fill: '#52525b' }} />
          <YAxis tick={{ fontSize: 8, fontFamily: 'monospace', fill: '#52525b' }} width={30} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toFixed(1)}/bbl`]} />
          <Legend iconSize={8} wrapperStyle={{ fontSize: '8px', fontFamily: 'monospace' }} />
          <Area type="monotone" dataKey="gasoline" name="Gasoline" stroke={CHART_COLORS.gasoline} fill={`url(#grad-gasoline)`} strokeWidth={1.5} />
          <Area type="monotone" dataKey="diesel" name="Diesel" stroke={CHART_COLORS.diesel} fill={`url(#grad-diesel)`} strokeWidth={1.5} />
          <Area type="monotone" dataKey="jetFuel" name="Jet Fuel" stroke={CHART_COLORS.jetFuel} fill={`url(#grad-jetFuel)`} strokeWidth={1.5} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function ImportDependencyView() {
  return (
    <div className="h-full flex flex-col gap-2">
      <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Import Origin Mix by Region (%)</div>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={IMPORT_DEPENDENCY} layout="vertical" margin={{ top: 5, right: 10, bottom: 5, left: 55 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 8, fontFamily: 'monospace', fill: '#52525b' }} tickFormatter={v => `${v}%`} />
          <YAxis type="category" dataKey="region" tick={{ fontSize: 8, fontFamily: 'monospace', fill: '#52525b' }} width={50} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${Number(v)}%`]} />
          <Legend iconSize={8} wrapperStyle={{ fontSize: '8px', fontFamily: 'monospace' }} />
          <Bar dataKey="middleEast" name="Middle East" stackId="a" fill={CHART_COLORS.middleEast} fillOpacity={0.8} />
          <Bar dataKey="russia" name="Russia" stackId="a" fill={CHART_COLORS.russia} fillOpacity={0.8} />
          <Bar dataKey="westAfrica" name="West Africa" stackId="a" fill={CHART_COLORS.westAfrica} fillOpacity={0.8} />
          <Bar dataKey="americas" name="Americas" stackId="a" fill={CHART_COLORS.americas} fillOpacity={0.8} />
          <Bar dataKey="other" name="Other" stackId="a" fill={CHART_COLORS.other} fillOpacity={0.8} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function FreightRateView({ impact }: { impact: ScenarioImpact | null }) {
  const multiplier = impact?.freightMultiplier ?? 1;
  const data = FREIGHT_RATE_HISTORY.map((d, i) => {
    const isProjection = i >= FREIGHT_RATE_HISTORY.length - 2;
    return {
      ...d,
      vlcc: isProjection ? Math.round(d.vlcc * multiplier) : d.vlcc,
      suezmax: isProjection ? Math.round(d.suezmax * multiplier) : d.suezmax,
      aframax: isProjection ? Math.round(d.aframax * multiplier) : d.aframax,
    };
  });

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Baltic Dirty Tanker Index — by Vessel Class</div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 8, fontFamily: 'monospace', fill: '#52525b' }} />
          <YAxis tick={{ fontSize: 8, fontFamily: 'monospace', fill: '#52525b' }} width={35} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend iconSize={8} wrapperStyle={{ fontSize: '8px', fontFamily: 'monospace' }} />
          <Line type="monotone" dataKey="vlcc" name="VLCC" stroke={CHART_COLORS.vlcc} strokeWidth={1.5} dot={false} />
          <Line type="monotone" dataKey="suezmax" name="Suezmax" stroke={CHART_COLORS.suezmax} strokeWidth={1.5} dot={false} />
          <Line type="monotone" dataKey="aframax" name="Aframax" stroke={CHART_COLORS.aframax} strokeWidth={1.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

interface AnalyticsPanelProps {
  impact: ScenarioImpact | null;
}

export function AnalyticsPanel({ impact }: AnalyticsPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>('risk');

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center px-4 py-3 border-b border-white/5 shrink-0">
        <BrainCircuit size={12} className="text-cyan-400 mr-2" />
        <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest">
          ML Risk & Market Analytics
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 shrink-0 overflow-x-auto">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1 px-3 py-2 text-[8px] font-mono font-bold uppercase tracking-widest whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'text-cyan-400 border-b border-cyan-500'
                  : 'text-zinc-600 hover:text-zinc-400'
              }`}
            >
              <Icon size={9} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Chart area */}
      <div className="flex-1 overflow-hidden p-3">
        {activeTab === 'risk' && <RiskBreakdownView impact={impact} />}
        {activeTab === 'inventory' && <InventoryView />}
        {activeTab === 'cracks' && <CrackSpreadView impact={impact} />}
        {activeTab === 'imports' && <ImportDependencyView />}
        {activeTab === 'freight' && <FreightRateView impact={impact} />}
      </div>
    </div>
  );
}
