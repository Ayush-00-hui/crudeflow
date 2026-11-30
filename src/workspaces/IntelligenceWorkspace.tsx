// ============================================================
// IntelligenceWorkspace.tsx — Full-Screen Intelligence Centre
// ============================================================

import { useState } from 'react';
import { Radio, Search } from 'lucide-react';
import type { Alert, AlertSeverity } from '../types';
import { IntelFeed } from '../components/intelligence/IntelFeed';
import { DataSourceBadge } from '../components/ui/DataSourceBadge';

interface IntelligenceWorkspaceProps {
  alerts: Alert[];
  isLiveBackend: boolean;
}

export default function IntelligenceWorkspace({
  alerts,
  isLiveBackend,
}: IntelligenceWorkspaceProps) {
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState<'all' | AlertSeverity>('all');

  const filtered = alerts.filter((a) => {
    if (severity !== 'all' && a.severity !== severity) return false;
    const q = search.trim().toLowerCase();
    if (
      q &&
      !a.title.toLowerCase().includes(q) &&
      !a.body.toLowerCase().includes(q) &&
      !a.category.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="h-full flex flex-col p-4 md:p-6 gap-4 overflow-hidden bg-[#03070D]">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2.5">
            <Radio size={18} className="text-[#38C8EC]" />
            <h1 className="font-display text-lg font-bold text-[#F0F4F8]">
              Intelligence Centre
            </h1>
            <DataSourceBadge mode={isLiveBackend ? 'backend-sim' : 'offline-demo'} />
          </div>
          <p className="text-xs text-[#A0B0C3] mt-1">
            Geopolitical alerts, maritime incident stream, and synthesized AI risk briefs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#718096]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search alerts..."
              className="pl-8 pr-3 py-1.5 rounded bg-[#0C1521] border border-[#223548] text-xs text-[#F0F4F8] placeholder-[#718096] focus:outline-none focus:border-[#38C8EC] w-56"
            />
          </div>
          <div className="flex items-center rounded bg-[#0C1521] border border-[#223548] p-0.5">
            {(['all', 'critical', 'warning', 'info'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSeverity(s)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono uppercase transition-colors ${
                  severity === s
                    ? 'bg-[#111E2C] text-[#38C8EC]'
                    : 'text-[#A0B0C3] hover:text-[#F0F4F8]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 rounded border border-[#223548] bg-[#0C1521] overflow-hidden">
        <IntelFeed alerts={filtered} />
      </div>
    </div>
  );
}
