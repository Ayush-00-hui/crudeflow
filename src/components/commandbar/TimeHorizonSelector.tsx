// ============================================================
// TimeHorizonSelector — Live / +24h / +7d / +30d toggle
// ============================================================

import { Clock } from 'lucide-react';
import type { TimeHorizon } from '../../types';

interface TimeHorizonSelectorProps {
  selected: TimeHorizon;
  onChange: (horizon: TimeHorizon) => void;
}

const OPTIONS: { id: TimeHorizon; label: string }[] = [
  { id: 'live', label: 'LIVE' },
  { id: '24h', label: '+24H' },
  { id: '7d', label: '+7D' },
  { id: '30d', label: '+30D' },
];

export function TimeHorizonSelector({ selected, onChange }: TimeHorizonSelectorProps) {
  return (
    <div className="flex items-center gap-2 px-4">
      <Clock size={12} className="text-zinc-500" />
      <div className="flex gap-0.5">
        {OPTIONS.map(opt => (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={`
              px-2.5 py-1 text-[9px] font-mono font-bold tracking-widest rounded transition-all duration-150
              ${selected === opt.id
                ? opt.id === 'live'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                  : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                : 'text-zinc-600 hover:text-zinc-400 border border-transparent hover:border-white/10'
              }
            `}
          >
            {opt.id === 'live' && selected === 'live' && (
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 animate-pulse" />
            )}
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
