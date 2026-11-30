// ============================================================
// SupplyChainWorkspace.tsx — Trade Flows & Regional Inventories
// ============================================================

import { useMemo } from 'react';
import { GitBranch } from 'lucide-react';
import type { EChartsOption } from 'echarts';
import { EChartBox } from '../components/charts/EChartBox';
import { DataSourceBadge } from '../components/ui/DataSourceBadge';
import { IMPORT_DEPENDENCY, REGIONAL_INVENTORIES } from '../data/mockRefinery';

export default function SupplyChainWorkspace() {
  const sankeyOption = useMemo<EChartsOption>(() => {
    const origins = ['Middle East', 'Russia', 'West Africa', 'Americas'];
    const dests = IMPORT_DEPENDENCY.map((d) => d.region);
    const nodes = [...origins, ...dests].map((name) => ({ name }));
    const links = IMPORT_DEPENDENCY.flatMap((d) => [
      { source: 'Middle East', target: d.region, value: d.middleEast },
      { source: 'Russia', target: d.region, value: d.russia },
      { source: 'West Africa', target: d.region, value: d.westAfrica },
      { source: 'Americas', target: d.region, value: d.americas },
    ]).filter((l) => l.value > 0);

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: '#070D15',
        borderColor: '#223548',
        textStyle: { color: '#F0F4F8', fontFamily: 'JetBrains Mono', fontSize: 11 },
      },
      series: [
        {
          type: 'sankey',
          layout: 'none',
          emphasis: { focus: 'adjacency' },
          data: nodes,
          links,
          label: { color: '#F0F4F8', fontFamily: 'JetBrains Mono', fontSize: 11 },
          lineStyle: { color: 'gradient', curveness: 0.5, opacity: 0.45 },
          itemStyle: { borderColor: '#223548', borderWidth: 1 },
        },
      ],
    };
  }, []);

  return (
    <div className="h-full flex flex-col p-4 md:p-6 gap-4 overflow-y-auto bg-[#03070D]">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2.5">
            <GitBranch size={18} className="text-[#2DD4BF]" />
            <h1 className="font-display text-lg font-bold text-[#F0F4F8]">
              Supply Chain Intelligence
            </h1>
            <DataSourceBadge mode="offline-demo" />
          </div>
          <p className="text-xs text-[#A0B0C3] mt-1">
            Regional crude import dependency flows and strategic storage utilization (demonstration dataset).
          </p>
        </div>
      </div>

      {/* Sankey Flow */}
      <div className="flex-1 min-h-[300px] rounded border border-[#223548] bg-[#0C1521] p-4 flex flex-col">
        <div className="text-xs font-mono uppercase tracking-wider text-[#A0B0C3] mb-2">
          Origin-to-Destination Import Dependency (% Share)
        </div>
        <div className="flex-1 min-h-0">
          <EChartBox option={sankeyOption} />
        </div>
      </div>

      {/* Regional Inventories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {REGIONAL_INVENTORIES.map((inv) => {
          const pct = Math.round((inv.currentMmbbl / inv.capacityMmbbl) * 100);
          return (
            <div
              key={inv.region}
              className="rounded bg-[#0C1521] border border-[#223548] p-3.5"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#F0F4F8]">
                <span>{inv.region}</span>
                <span className="font-mono text-[#38C8EC]">{pct}%</span>
              </div>
              <div className="w-full h-1.5 rounded bg-[#070D15] mt-2 overflow-hidden">
                <div
                  className="h-full bg-[#2DD4BF]"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-[#A0B0C3] mt-2">
                <span>{inv.currentMmbbl.toFixed(0)} Mmbbl</span>
                <span>{inv.daysOfSupply}d cover</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
