// ============================================================
// CommandBar.tsx — CRUDEFLOW 3.0 Ocean Command Top Bar
// ============================================================

import { useEffect, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Menu,
  Search,
  Monitor,
} from 'lucide-react';
import type { CommodityPrice, TimeHorizon } from '../../types';
import { CommodityTicker } from './CommodityTicker';
import { RiskGauge } from './RiskGauge';
import { VesselCounter } from './VesselCounter';
import { TimeHorizonSelector } from './TimeHorizonSelector';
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
}: CommandBarProps) {
  const utcClock = useUtcClock();
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const setCommandPaletteOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const presentationMode = useAppStore((s) => s.presentationMode);
  const togglePresentationMode = useAppStore((s) => s.togglePresentationMode);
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

  return (
    <header className="h-14 border-b border-[#223548] bg-[#070D15] flex items-center relative z-50 overflow-hidden shrink-0">
      {/* Sidebar toggle + CrudeFlow Brand */}
      <div className="flex items-center gap-2.5 px-3 border-r border-[#223548] h-full shrink-0">
        {!presentationMode && (
          <button
            onClick={toggleSidebar}
            aria-label="Toggle navigation sidebar"
            className="p-1.5 rounded text-[#A0B0C3] hover:text-[#F0F4F8] hover:bg-[#111E2C] transition-colors"
          >
            <Menu size={15} />
          </button>
        )}

        <div className="flex items-center gap-2">
          <img
            src="/brand/crudeflow-icon.svg"
            alt="CrudeFlow"
            className="w-7 h-7 shrink-0"
          />
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm font-bold tracking-wide text-[#F0F4F8]">
              CRUDE<span className="text-[#38C8EC]">FLOW</span>
              <span className="ml-1.5 text-[10px] font-mono text-[#D4AB62]">3.0</span>
            </span>
            <span className="text-[10px] font-mono text-[#718096] hidden sm:block">
              See the Flow. Anticipate the Disruption.
            </span>
          </div>
        </div>
      </div>

      {/* Command Palette Trigger */}
      <div className="px-2.5 border-r border-[#223548] h-full hidden md:flex items-center shrink-0">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          aria-label="Open command palette"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#0C1521] border border-[#223548] hover:border-[#38C8EC] text-xs text-[#A0B0C3] hover:text-[#F0F4F8] transition-colors"
        >
          <Search size={12} className="text-[#38C8EC]" />
          <span className="hidden lg:inline">Search...</span>
          <kbd className="px-1 py-0.5 rounded bg-[#111E2C] text-[10px] font-mono text-[#718096]">
            Ctrl+K
          </kbd>
        </button>
      </div>

      {/* Commodity Ticker */}
      <CommodityTicker commodities={commodities} />

      {/* Right telemetry & controls */}
      <div className="flex items-center ml-auto shrink-0 h-full border-l border-[#223548]">
        <RiskGauge score={globalRiskScore} />
        <div className="hidden sm:flex h-full">
          <VesselCounter count={vesselCount} />
        </div>
        <div className="hidden xl:flex h-full">
          <TimeHorizonSelector selected={timeHorizon} onChange={onTimeHorizonChange} />
        </div>

        <div className="hidden 2xl:flex items-center px-3 border-l border-[#223548] h-full text-[11px] font-mono text-[#A0B0C3] tabular-nums">
          {utcClock}
        </div>

        {/* Presentation mode */}
        <button
          onClick={togglePresentationMode}
          aria-label="Toggle presentation mode"
          title="Presentation Mode"
          className={`flex items-center justify-center px-2.5 border-l border-[#223548] h-full transition-colors ${
            presentationMode
              ? 'bg-[#111E2C] text-[#38C8EC]'
              : 'text-[#A0B0C3] hover:text-[#F0F4F8] hover:bg-[#111E2C]'
          }`}
        >
          <Monitor size={14} />
        </button>

        {/* Fullscreen toggle */}
        <button
          onClick={handleToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen mode'}
          className="flex items-center justify-center px-2.5 border-l border-[#223548] h-full text-[#A0B0C3] hover:text-[#F0F4F8] hover:bg-[#111E2C] transition-colors"
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>
    </header>
  );
}
