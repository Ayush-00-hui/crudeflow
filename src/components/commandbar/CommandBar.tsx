// ============================================================
// CommandBar — Top command bar container
// ============================================================

import { Activity } from 'lucide-react';
import type { CommodityPrice, TimeHorizon } from '../../types';
import { CommodityTicker } from './CommodityTicker';
import { RiskGauge } from './RiskGauge';
import { VesselCounter } from './VesselCounter';
import { TimeHorizonSelector } from './TimeHorizonSelector';
import { LivePulse } from '../ui/LivePulse';

interface CommandBarProps {
  commodities: CommodityPrice[];
  globalRiskScore: number;
  vesselCount: number;
  timeHorizon: TimeHorizon;
  onTimeHorizonChange: (h: TimeHorizon) => void;
}

export function CommandBar({
  commodities,
  globalRiskScore,
  vesselCount,
  timeHorizon,
  onTimeHorizonChange,
}: CommandBarProps) {
  return (
    <header className="h-14 border-b border-white/5 bg-black/95 backdrop-blur-xl flex items-center relative z-50 overflow-hidden">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 border-r border-white/5 h-full shrink-0">
        <div className="relative">
          <Activity size={18} className="text-cyan-500" />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-sm font-black text-white tracking-tight">CRUDE<span className="text-cyan-500">FLOW</span></span>
          <span className="text-[8px] font-mono text-zinc-600 tracking-widest uppercase">Energy Intelligence</span>
        </div>
      </div>

      {/* Commodity Ticker */}
      <CommodityTicker commodities={commodities} />

      {/* Right controls */}
      <div className="flex items-center ml-auto shrink-0 h-full border-l border-white/5">
        <RiskGauge score={globalRiskScore} />
        <VesselCounter count={vesselCount} />
        <TimeHorizonSelector selected={timeHorizon} onChange={onTimeHorizonChange} />

        {/* Live indicator */}
        <div className="flex items-center px-3 border-l border-white/5 h-full">
          <LivePulse color="emerald" label="LIVE" />
        </div>
      </div>
    </header>
  );
}
