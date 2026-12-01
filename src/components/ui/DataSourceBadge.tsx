// ============================================================
// DataSourceBadge.tsx — Explicit Telemetry & Model Provenance
// ============================================================

interface DataSourceBadgeProps {
  mode: 'backend-sim' | 'offline-demo' | 'ml-model';
  className?: string;
}

const BADGE_MAP = {
  'backend-sim': {
    label: 'BACKEND STREAM (SIMULATED)',
    color: '#2DD4BF',
    bg: 'rgba(45, 212, 191, 0.10)',
    border: 'rgba(45, 212, 191, 0.30)',
  },
  'offline-demo': {
    label: 'OFFLINE DEMONSTRATION',
    color: '#F6B94B',
    bg: 'rgba(246, 185, 75, 0.10)',
    border: 'rgba(246, 185, 75, 0.30)',
  },
  'ml-model': {
    label: 'ML MODEL OUTPUT',
    color: '#38C8EC',
    bg: 'rgba(56, 200, 236, 0.10)',
    border: 'rgba(56, 200, 236, 0.30)',
  },
} as const;

export function DataSourceBadge({ mode, className = '' }: DataSourceBadgeProps) {
  const cfg = BADGE_MAP[mode];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-medium uppercase tracking-wider border ${className}`}
      style={{
        color: cfg.color,
        backgroundColor: cfg.bg,
        borderColor: cfg.border,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: cfg.color }}
      />
      {cfg.label}
    </span>
  );
}
