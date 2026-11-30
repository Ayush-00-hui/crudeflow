// ============================================================
// RiskGauge — Global Supply Risk Index arc gauge (0–100)
// ============================================================




interface RiskGaugeProps {
  score: number; // 0–100
}

function getRiskColor(score: number): string {
  if (score >= 70) return '#ef4444';
  if (score >= 45) return '#f59e0b';
  return '#10b981';
}

function getRiskLabel(score: number): string {
  if (score >= 70) return 'HIGH';
  if (score >= 45) return 'MODERATE';
  return 'LOW';
}

export function RiskGauge({ score }: RiskGaugeProps) {
  const color = getRiskColor(score);
  const label = getRiskLabel(score);
  const radius = 32;
  const circumference = Math.PI * radius; // half-circle arc
  const arcLength = (score / 100) * circumference;
  const strokeDashoffset = circumference - arcLength;

  return (
    <div className="flex items-center gap-2 px-4 border-r border-white/5">
      <div className="relative w-16 h-9">
        <svg viewBox="0 0 80 44" className="w-full h-full overflow-visible">
          {/* Background arc */}
          <path
            d="M 8 40 A 32 32 0 0 1 72 40"
            fill="none"
            stroke="#1f1f23"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Score arc */}
          <path
            d="M 8 40 A 32 32 0 0 1 72 40"
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.5s ease' }}
          />
          {/* Needle dot */}
          <circle
            cx="40"
            cy="40"
            r="3"
            fill={color}
            style={{ filter: `drop-shadow(0 0 4px ${color})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-0.5">
          <span className="text-sm font-mono font-black leading-none" style={{ color }}>
            {Math.round(score)}
          </span>
        </div>
      </div>
      <div className="flex flex-col">
        <span className="text-[8px] font-mono tracking-widest text-zinc-500 uppercase">Supply Risk</span>
        <span className="text-[9px] font-mono font-bold tracking-widest uppercase" style={{ color }}>
          {label}
        </span>
      </div>
    </div>
  );
}
