// ============================================================
// StatusBadge — Semantic status badges (normal/elevated/critical)
// ============================================================


import type { RiskLevel, AlertSeverity } from '../../types';

interface StatusBadgeProps {
  level?: RiskLevel;
  severity?: AlertSeverity;
  label?: string;
  pulse?: boolean;
  size?: 'sm' | 'md';
}

const riskConfig = {
  normal: { label: 'NORMAL', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  elevated: { label: 'ELEVATED', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  critical: { label: 'CRITICAL', cls: 'bg-red-500/15 text-red-400 border-red-500/30' },
};

const severityConfig = {
  info: { label: 'INFO', cls: 'bg-blue-500/15 text-blue-400 border-blue-500/30' },
  warning: { label: 'WARN', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
  critical: { label: 'CRIT', cls: 'bg-red-500/15 text-red-400 border-red-500/30' },
};

export function StatusBadge({ level, severity, label, pulse, size = 'sm' }: StatusBadgeProps) {
  const config = level ? riskConfig[level] : severity ? severityConfig[severity] : riskConfig.normal;
  const displayLabel = label ?? config.label;
  const textSize = size === 'sm' ? 'text-[9px]' : 'text-[11px]';

  return (
    <span className={`
      inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono font-bold tracking-widest
      ${textSize} ${config.cls}
    `}>
      {pulse && (
        <span className="relative flex h-1.5 w-1.5">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
            level === 'critical' || severity === 'critical' ? 'bg-red-400' :
            level === 'elevated' || severity === 'warning' ? 'bg-amber-400' : 'bg-emerald-400'
          }`} />
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
            level === 'critical' || severity === 'critical' ? 'bg-red-500' :
            level === 'elevated' || severity === 'warning' ? 'bg-amber-500' : 'bg-emerald-500'
          }`} />
        </span>
      )}
      {displayLabel}
    </span>
  );
}
