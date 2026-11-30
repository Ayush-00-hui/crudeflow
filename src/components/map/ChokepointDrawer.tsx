// ============================================================
// ChokepointDrawer — Slide-in inspection panel for chokepoints
// ============================================================

import { useState, useEffect } from 'react';
import { X, Clock, Ship, Droplets, Gauge, Radio, TrendingUp, Compass } from 'lucide-react';
import type { Chokepoint, ChokepointForecast } from '../../types';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfidenceBar } from '../ui/ConfidenceBar';
import { formatMbbd } from '../../utils/formatters';
import { mlClient } from '../../services/mlClient';

interface ChokepointDrawerProps {
  chokepoint: Chokepoint | null;
  onClose: () => void;
}

export function ChokepointDrawer({ chokepoint, onClose }: ChokepointDrawerProps) {
  const [forecast, setForecast] = useState<ChokepointForecast | null>(null);

  useEffect(() => {
    if (!chokepoint) {
      setForecast(null);
      return;
    }
    mlClient
      .getChokepointForecast(chokepoint.id)
      .then(setForecast)
      .catch(() => setForecast(null));
  }, [chokepoint]);

  if (!chokepoint) return null;

  return (
    <div className="absolute right-0 top-0 bottom-0 w-80 z-30 flex flex-col">
      <div className="glass-panel h-full border-l border-white/8 rounded-none flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <StatusBadge level={chokepoint.riskLevel} pulse />
              <span className="text-[9px] font-mono text-zinc-500 tracking-widest">CHOKEPOINT</span>
            </div>
            <h3 className="text-sm font-bold text-white leading-tight">{chokepoint.name}</h3>
            <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
              {chokepoint.lat.toFixed(2)}°N, {chokepoint.lon.toFixed(2)}°E
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded transition-colors text-zinc-500 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>

        {/* Metrics grid */}
        <div className="p-4 border-b border-white/5 grid grid-cols-2 gap-3">
          <div className="bg-white/3 rounded-lg p-3 border border-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <Ship size={10} className="text-cyan-500" />
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Queue</span>
            </div>
            <div className="text-xl font-mono font-black text-cyan-400">
              {chokepoint.vesselQueueCount}
            </div>
            <div className="text-[9px] font-mono text-zinc-600">vessels waiting</div>
          </div>

          <div className="bg-white/3 rounded-lg p-3 border border-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock size={10} className="text-amber-500" />
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Avg Wait</span>
            </div>
            <div className="text-xl font-mono font-black text-amber-400">
              {chokepoint.avgWaitTimeHours.toFixed(1)}
            </div>
            <div className="text-[9px] font-mono text-zinc-600">hours</div>
          </div>

          <div className="bg-white/3 rounded-lg p-3 border border-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <Droplets size={10} className="text-blue-500" />
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Throughput</span>
            </div>
            <div className="text-base font-mono font-black text-blue-400">
              {formatMbbd(chokepoint.dailyThroughputMbbd)}
            </div>
          </div>

          <div className="bg-white/3 rounded-lg p-3 border border-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <Gauge size={10} className={chokepoint.riskLevel === 'critical' ? 'text-red-500' : 'text-zinc-400'} />
              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Risk Score</span>
            </div>
            <div className={`text-xl font-mono font-black ${
              chokepoint.riskLevel === 'critical' ? 'text-red-400' :
              chokepoint.riskLevel === 'elevated' ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {chokepoint.disruptionRiskScore}
            </div>
            <div className="text-[9px] font-mono text-zinc-600">/ 100</div>
          </div>
        </div>

        {/* Risk score bar */}
        <div className="px-4 py-3 border-b border-white/5">
          <ConfidenceBar
            confidence={chokepoint.disruptionRiskScore / 100}
            label="Disruption Risk"
          />
        </div>

        {/* Transit fee */}
        {chokepoint.transitFeePctCargo > 0 && (
          <div className="px-4 py-3 border-b border-white/5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">War Risk Surcharge</span>
              <span className="text-sm font-mono font-bold text-red-400">
                +{chokepoint.transitFeePctCargo}% cargo value
              </span>
            </div>
          </div>
        )}

        {/* ML 7-Day Disruption Forecast */}
        {forecast && (
          <div className="px-4 py-3 border-b border-white/5 bg-cyan-950/20">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <TrendingUp size={11} className="text-cyan-400" />
                <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest font-bold">
                  7-Day ML Disruption Forecast
                </span>
              </div>
              <span className="text-[9px] font-mono font-bold text-amber-400">
                {(forecast.disruptionProbability * 100).toFixed(0)}% PROB
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-2.5">
              <div className="bg-black/40 border border-white/5 rounded p-2">
                <div className="text-[8px] font-mono text-zinc-500 uppercase">Est. Delay</div>
                <div className="text-sm font-mono font-bold text-amber-400">
                  +{forecast.predictedTransitDelayDays} days
                </div>
              </div>
              <div className="bg-black/40 border border-white/5 rounded p-2">
                <div className="text-[8px] font-mono text-zinc-500 uppercase">Volume At Risk</div>
                <div className="text-sm font-mono font-bold text-red-400">
                  {forecast.throughputAtRiskMbbd} Mbbd
                </div>
              </div>
            </div>

            {/* Mini Trajectory Bars */}
            <div className="space-y-1 mb-2">
              <div className="flex items-center justify-between text-[8px] font-mono text-zinc-500">
                <span>QUEUE PROJECTION</span>
                <span>DAY 1 → 7</span>
              </div>
              <div className="flex items-end gap-1 h-8 bg-black/40 rounded p-1 border border-white/5">
                {forecast.forecastSeries.map((s) => {
                  const maxQ = Math.max(...forecast.forecastSeries.map(x => x.predictedQueue), 50);
                  const heightPct = Math.min(100, Math.max(15, (s.predictedQueue / maxQ) * 100));
                  return (
                    <div
                      key={s.day}
                      className="flex-1 bg-cyan-500/30 hover:bg-cyan-500/60 rounded-xs transition-all relative group"
                      style={{ height: `${heightPct}%` }}
                    >
                      <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1 z-30 bg-black border border-cyan-500/40 px-1.5 py-0.5 rounded text-[8px] font-mono text-cyan-300 whitespace-nowrap shadow-lg">
                        D{s.day}: {s.predictedQueue}v ({s.predictedWaitHours}h)
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Alternative Corridor Reroute */}
            {forecast.alternativeRoute && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded p-2 mt-2">
                <div className="flex items-center gap-1 text-[8px] font-mono text-amber-400 font-bold uppercase mb-0.5">
                  <Compass size={9} />
                  <span>Recommended Reroute</span>
                </div>
                <div className="text-[10px] font-mono font-semibold text-white leading-tight">
                  {forecast.alternativeRoute}
                </div>
                {forecast.rerouteDelayDays && (
                  <div className="text-[8px] font-mono text-amber-300/80 mt-0.5">
                    +{forecast.rerouteDelayDays}d transit delta
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Intel context */}
        <div className="px-4 py-3 border-b border-white/5 flex-1 overflow-y-auto">
          <div className="flex items-center gap-1.5 mb-2">
            <Radio size={10} className="text-cyan-500" />
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Intelligence Context</span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-relaxed">{chokepoint.geopoliticalContext}</p>
        </div>

        {/* Affected routes */}
        <div className="p-4">
          <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider mb-2">Affected Routes</div>
          <div className="flex flex-wrap gap-1">
            {chokepoint.affectedRoutes.map(r => (
              <span key={r} className="px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded text-[9px] font-mono text-cyan-500">
                {r.replace(/-/g, ' ').toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
