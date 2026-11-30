// ============================================================
// CommandBar — Enterprise Mission-Control Top Bar
// ============================================================

import { useEffect, useState } from 'react';
import { Activity, Maximize2, Minimize2, Wifi, WifiOff, Menu } from 'lucide-react';
import type { CommodityPrice, TimeHorizon } from '../../types';
import { CommodityTicker } from './CommodityTicker';
import { RiskGauge } from './RiskGauge';
import { VesselCounter } from './VesselCounter';
import { TimeHorizonSelector } from './TimeHorizonSelector';
import { useWebSocket } from '../../hooks/useWebSocket';
import { useAppStore } from '../../stores/useAppStore';

interface CommandBarProps {
  commodities: CommodityPrice[];
  globalRiskScore: number;
  vesselCount: number;
  timeHorizon: TimeHorizon;
  onTimeHorizonChange: (h: TimeHorizon) => void;
  isLiveBackend?: boolean;
}

function useUtcClock(): string {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

export function CommandBar({
  commodities,
  globalRiskScore,
  vesselCount,
  timeHorizon,
  onTimeHorizonChange,
  isLiveBackend = false,
}: CommandBarProps) {
  const utcClock = useUtcClock();
  const { isConnected, status } = useWebSocket();
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const isFullscreen = useAppStore((s) => s.isFullscreen);
  const setIsFullscreen = useAppStore((s) => s.setIsFullscreen);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [setIsFullscreen]);

  const wsLive = isConnected || isLiveBackend;

  return (
    <header className="h-14 border-b border-[#203247] bg-[#0B1220] flex items-center relative z-50 overflow-hidden shrink-0">
      {/* Sidebar toggle + Brand */}
      <div className="flex items-center gap-2.5 px-3 border-r border-[#203247] h-full shrink-0">
        <button
          onClick={toggleSidebar}
          aria-label="Toggle navigation sidebar"
          className="p-1.5 rounded text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#101B2D] transition-colors"
        >
          <Menu size={15} />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-[#101B2D] border border-[#203247] flex items-center justify-center relative">
            <Activity size={15} className="text-[#38BDF8]" />
            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm font-bold tracking-tight text-[#E2E8F0]">
              CRUDE<span className="text-[#38BDF8]">FLOW</span>
            </span>
            <span className="text-[9px] font-mono text-[#94A3B8] tracking-wider hidden sm:block">
              Global Energy Intelligence, Visualized
            </span>
          </div>
        </div>
      </div>

      {/* Market & Feed Status */}
      <div className="hidden xl:flex items-center gap-3 px-3 border-r border-[#203247] h-full shrink-0 text-[10px] font-mono">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
          <span className="text-[#94A3B8]">MARKET</span>
          <span className="text-[#22C55E] font-semibold">24H SPOT</span>
        </div>
        <div className="h-3.5 w-px bg-[#203247]" />
        <div
          className="flex items-center gap-1.5"
          title={`WebSocket: ${status} | Simulated telemetry feed`}
        >
          {wsLive ? (
            <Wifi size={11} className="text-[#14B8A6]" />
          ) : (
            <WifiOff size={11} className="text-[#F59E0B]" />
          )}
          <span className={wsLive ? 'text-[#14B8A6] font-semibold' : 'text-[#F59E0B] font-semibold'}>
            {wsLive ? 'WS LIVE' : 'LOCAL SIM'}
          </span>
        </div>
      </div>

      {/* Commodity Ticker */}
      <CommodityTicker commodities={commodities} />

      {/* Right telemetry & controls */}
      <div className="flex items-center ml-auto shrink-0 h-full border-l border-[#203247]">
        <RiskGauge score={globalRiskScore} />
        <div className="hidden sm:flex h-full">
          <VesselCounter count={vesselCount} />
        </div>
        <div className="hidden lg:flex h-full">
          <TimeHorizonSelector selected={timeHorizon} onChange={onTimeHorizonChange} />
        </div>

        {/* UTC Clock */}
        <div className="hidden 2xl:flex items-center px-3 border-l border-[#203247] h-full text-[10px] font-mono text-[#94A3B8] tabular-nums">
          {utcClock}
        </div>

        {/* Fullscreen toggle */}
        <button
          onClick={handleToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen mode'}
          className="flex items-center justify-center px-3 border-l border-[#203247] h-full text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#101B2D] transition-colors"
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>
    </header>
  );
}
