// ============================================================
// StatusBar.tsx — Bottom System Telemetry & Diagnostics Strip
// ============================================================

import { useWebSocket } from '../../hooks/useWebSocket';
import { useAppStore } from '../../stores/useAppStore';

interface StatusBarProps {
  isLiveBackend: boolean;
  lastUpdated: Date;
}

export function StatusBar({ isLiveBackend, lastUpdated }: StatusBarProps) {
  const { status } = useWebSocket();
  const graphicsPreset = useAppStore((s) => s.graphicsPreset);
  const viewMode = useAppStore((s) => s.viewMode);

  const connectionLabel =
    status === 'connected' && isLiveBackend
      ? 'Backend connected'
      : status === 'connecting'
      ? 'Reconnecting'
      : 'Offline demonstration';

  const sourceLabel = isLiveBackend
    ? 'Backend streaming simulated telemetry'
    : 'Local simulated fallback';

  return (
    <footer className="h-7 px-3 border-t border-[#223548] bg-[#070D15] flex items-center justify-between text-[11px] font-mono text-[#A0B0C3] shrink-0 select-none">
      <div className="flex items-center gap-3 min-w-0">
        <span className="flex items-center gap-1.5 shrink-0">
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{
              backgroundColor:
                status === 'connected'
                  ? '#34D399'
                  : status === 'connecting'
                  ? '#F6B94B'
                  : '#F45B69',
            }}
          />
          <span className="text-[#F0F4F8]">{connectionLabel}</span>
        </span>
        <span className="text-[#223548] hidden sm:inline">·</span>
        <span className="hidden sm:inline truncate text-[#A0B0C3]">
          Source: {sourceLabel}
        </span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden md:inline text-[#718096]">
          Last update: {lastUpdated.toISOString().slice(11, 19)} UTC
        </span>
        <span className="text-[#223548] hidden md:inline">·</span>
        <span className="text-[#38C8EC] uppercase">
          {viewMode.toUpperCase()} / {graphicsPreset}
        </span>
      </div>
    </footer>
  );
}
