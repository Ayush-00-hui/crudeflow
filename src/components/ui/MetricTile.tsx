// ============================================================
// MetricTile.tsx — Enterprise KPI Tile (Ocean Intelligence)
// ============================================================

import type { ReactNode } from 'react';
import { cn } from './cn';

interface MetricTileProps {
  label: string;
  value: ReactNode;
  sublabel?: string;
  accent?: string;
  className?: string;
}

export function MetricTile({
  label,
  value,
  sublabel,
  accent = '#F0F4F8',
  className,
}: MetricTileProps) {
  return (
    <div
      className={cn(
        'rounded bg-[#0C1521] border border-[#223548] px-3 py-2.5 flex flex-col justify-between',
        className
      )}
    >
      <span className="text-[11px] font-mono uppercase tracking-wider text-[#A0B0C3]">
        {label}
      </span>
      <div
        className="text-lg font-mono font-bold tabular-nums mt-1 leading-tight"
        style={{ color: accent }}
      >
        {value}
      </div>
      {sublabel && (
        <span className="text-[11px] font-mono text-[#718096] mt-0.5 truncate">
          {sublabel}
        </span>
      )}
    </div>
  );
}
