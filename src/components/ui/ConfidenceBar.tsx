// ============================================================
// ConfidenceBar — AI confidence score bar
// ============================================================


import { formatConfidence } from '../../utils/formatters';

interface ConfidenceBarProps {
  confidence: number; // 0–1
  label?: string;
}

export function ConfidenceBar({ confidence, label = 'Confidence' }: ConfidenceBarProps) {
  const pct = confidence * 100;
  const color = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">{label}</span>
        <span className="text-[11px] font-mono font-bold" style={{ color }}>{formatConfidence(confidence)}</span>
      </div>
      <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
