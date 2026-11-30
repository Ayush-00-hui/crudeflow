// ============================================================
// LivePulse — Animated live indicator dot
// ============================================================



interface LivePulseProps {
  color?: 'emerald' | 'amber' | 'red' | 'cyan';
  label?: string;
}

const colorMap = {
  emerald: { ring: 'bg-emerald-400', dot: 'bg-emerald-500' },
  amber:   { ring: 'bg-amber-400',   dot: 'bg-amber-500'   },
  red:     { ring: 'bg-red-400',     dot: 'bg-red-500'     },
  cyan:    { ring: 'bg-cyan-400',    dot: 'bg-cyan-500'    },
};

export function LivePulse({ color = 'emerald', label }: LivePulseProps) {
  const { ring, dot } = colorMap[color];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="relative flex h-2 w-2">
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${ring} opacity-75`} />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${dot}`} />
      </span>
      {label && (
        <span className="text-[10px] font-mono font-bold tracking-widest text-zinc-400 uppercase">
          {label}
        </span>
      )}
    </span>
  );
}
