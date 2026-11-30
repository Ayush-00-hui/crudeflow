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
  const color = isUp ? '#22C55E' : isDown ? '#EF4444' : '#94A3B8';
  const TrendIcon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;

  return (
    <div className="flex items-center gap-3 px-4 py-1.5 border-r border-[#203247] shrink-0 hover:bg-[#101B2D]/70 transition-colors cursor-default">
      <div className="flex flex-col min-w-[92px]">
        <span className="text-[9px] font-mono tracking-widest text-[#94A3B8] uppercase">
          {commodity.label}
        </span>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-xs font-mono font-bold text-[#E2E8F0] tabular-nums">
            {commodity.id === 'bdti'
              ? commodity.price.toFixed(0)
              : formatPrice(commodity.price)}
            <span className="text-[9px] text-[#94A3B8] font-normal ml-0.5">
              {commodity.unit}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-0.5 mt-0.5">
          <TrendIcon size={9} style={{ color }} />
          <span className="text-[10px] font-mono font-semibold tabular-nums" style={{ color }}>
            {formatPct(commodity.changePct)}
          </span>
        </div>
      </div>
      <Sparkline
        data={commodity.history}
        width={54}
        height={20}
        trend={commodity.trend}
      />
    </div>
  );
}

export function CommodityTicker({ commodities }: CommodityTickerProps) {
  const doubled = [...commodities, ...commodities];

  return (
    <div className="relative overflow-hidden flex-1 min-w-0">
      <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[#0B1220] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[#0B1220] to-transparent z-10 pointer-events-none" />
      <div className="ticker-scroll flex">
        {doubled.map((c, i) => (
          <TickerItem key={`${c.id}-${i}`} commodity={c} />
        ))}
      </div>
    </div>
  );
}
