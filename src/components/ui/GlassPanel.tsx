// ============================================================
// GlassPanel — Glassmorphic container component
// ============================================================



interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
  noPadding?: boolean;
}

export function GlassPanel({ children, className = '', onClick, hover, noPadding }: GlassPanelProps) {
  return (
    <div
      onClick={onClick}
      className={`
        glass-panel
        ${noPadding ? '' : 'p-4'}
        ${hover ? 'hover:border-cyan-500/50 hover:bg-white/8 cursor-pointer transition-all duration-200' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
