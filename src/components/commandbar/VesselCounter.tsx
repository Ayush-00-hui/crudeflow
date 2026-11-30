// ============================================================
// VesselCounter — Active vessel count with pulse animation
// ============================================================

import { Ship } from 'lucide-react';
import { LivePulse } from '../ui/LivePulse';

interface VesselCounterProps {
  count: number;
}

export function VesselCounter({ count }: VesselCounterProps) {
  return (
    <div className="flex items-center gap-2 px-4 border-r border-white/5">
      <Ship size={14} className="text-cyan-500" />
      <div className="flex flex-col">
        <span className="text-[8px] font-mono tracking-widest text-zinc-500 uppercase">Active Tankers</span>
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-mono font-black text-cyan-400">{count}</span>
          <LivePulse color="cyan" />
        </div>
      </div>
    </div>
  );
}
