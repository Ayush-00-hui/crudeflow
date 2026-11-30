// ============================================================
// CommodityTicker — Scrolling live commodity price strip
// ============================================================

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { CommodityPrice } from '../../types';
import { Sparkline } from '../ui/Sparkline';
import { formatPrice, formatPct } from '../../utils/formatters';

interface CommodityTickerProps {
  commodities: CommodityPrice[];
}

function TickerItem({ commodity }: { commodity: CommodityPrice }) {
  const isUp = commodity.changePct > 0;
  const isDown = commodity.changePct < 0;
  const color = isUp ? '#10b981' : isDown ? '#ef4444' : '#6b7280';
  const TrendIcon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;

  return (
    <div className="flex items-center gap-3 px-4 py-1.5 border-r border-white/5 shrink-0 hover:bg-white/5 transition-colors cursor-default">
      <div className="flex flex-col min-w-[90px]">
        <span className="text-[9px] font-mono tracking-widest text-zinc-500 uppercase">{commodity.label}</span>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-sm font-mono font-bold text-white">
            {commodity.id === 'bdti'
              ? commodity.price.toFixed(0)
              : formatPrice(commodity.price)}
            <span className="text-[9px] text-zinc-500 font-normal">{commodity.unit}</span>
          </span>
        </div>
        <div className="flex items-center gap-0.5 mt-0.5">
          <TrendIcon size={9} style={{ color }} />
          <span className="text-[10px] font-mono font-semibold" style={{ color }}>
            {formatPct(commodity.changePct)}
          </span>
        </div>
      </div>
      <Sparkline
        data={commodity.history}
        width={56}
        height={22}
        trend={commodity.trend}
      />
    </div>
  );
}

export function CommodityTicker({ commodities }: CommodityTickerProps) {
  // Duplicate for seamless scroll loop
  const doubled = [...commodities, ...commodities];

  return (
    <div className="relative overflow-hidden flex-1 max-w-[700px]">
      <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none" />
      <div className="ticker-scroll flex">
        {doubled.map((c, i) => (
          <TickerItem key={`${c.id}-${i}`} commodity={c} />
        ))}
      </div>
    </div>
  );
}
