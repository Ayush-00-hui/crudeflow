// ============================================================
// FleetIntelligenceView.tsx — Dark Fleet Detection & AIS Anomaly Table
// Consumes mlClient.getFleetAnomalies() & live vessel telemetry
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import { Search, Crosshair, Box, AlertTriangle, ShieldAlert } from 'lucide-react';
import type { FleetAnomalySummary, RiskLevel, Vessel } from '../../types';
import { mlClient } from '../../services/mlClient';
import { useAppStore } from '../../stores/useAppStore';

interface FleetIntelligenceViewProps {
  vessels: Vessel[];
  onSelectVessel: (v: Vessel) => void;
}

export function FleetIntelligenceView({
  vessels,
  onSelectVessel,
}: FleetIntelligenceViewProps) {
  const [summary, setSummary] = useState<FleetAnomalySummary | null>(null);
  const [severityFilter, setSeverityFilter] = useState<'all' | RiskLevel>('all');
  const [query, setQuery] = useState('');

  const flyTo = useAppStore((s) => s.flyTo);
  const openVesselInspection = useAppStore((s) => s.openVesselInspection);

  useEffect(() => {
    mlClient
      .getFleetAnomalies()
      .then(setSummary)
      .catch(() => {
        // Fallback: derive summary directly from live vessel list
        setSummary(null);
      });
  }, []);

  const displayedVessels = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vessels
      .filter((v) => {
        if (severityFilter !== 'all' && v.riskLevel !== severityFilter) return false;
        if (
          q &&
          !v.name.toLowerCase().includes(q) &&
          !v.imo.toLowerCase().includes(q) &&
          !v.cargoGrade.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.aisFlags.length - a.aisFlags.length);
  }, [vessels, severityFilter, query]);

  const flaggedCount =
    summary?.flaggedVessels ?? vessels.filter((v) => v.aisFlags.length > 0).length;
  const anomalyRate =
    summary?.anomalyRatePct ??
    (vessels.length > 0 ? (flaggedCount / vessels.length) * 100 : 0);

  return (
    <div className="h-full flex flex-col gap-2.5 overflow-hidden">
      {/* Top KPI + Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3 text-[11px] font-mono">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#050A12] border border-[#203247]">
            <ShieldAlert size={12} className="text-[#F59E0B]" />
            <span className="text-[#94A3B8]">FLAGGED:</span>
            <span className="text-[#E2E8F0] font-bold">{flaggedCount}</span>
            <span className="text-[#64748B]">/ {summary?.totalVessels ?? vessels.length}</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#050A12] border border-[#203247]">
            <span className="text-[#94A3B8]">ANOMALY RATE:</span>
            <span className="text-[#EF4444] font-bold">{anomalyRate.toFixed(1)}%</span>
          </div>
          {summary && (
            <div className="hidden xl:flex items-center gap-2 text-[10px] text-[#94A3B8]">
              <span>Spoofing: {summary.anomaliesByType.spoofing}</span>
              <span>·</span>
              <span>Dark: {summary.anomaliesByType.dark_activity}</span>
              <span>·</span>
              <span>Deviation: {summary.anomaliesByType.route_deviation}</span>
              <span>·</span>
              <span>Speed: {summary.anomaliesByType.speed_anomaly}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search
              size={11}
              className="absolute left-2 top-1/2 -translate-y-1/2 text-[#64748B]"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search IMO, vessel, cargo..."
              className="pl-6 pr-2.5 py-1 rounded bg-[#050A12] border border-[#203247] text-[11px] font-mono text-[#E2E8F0] placeholder-[#64748B] focus:outline-none focus:border-[#38BDF8] w-44"
            />
          </div>
          <div className="flex items-center rounded bg-[#050A12] border border-[#203247] p-0.5">
            {(['all', 'critical', 'elevated', 'normal'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSeverityFilter(lvl)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase transition-colors ${
                  severityFilter === lvl
                    ? 'bg-[#101B2D] text-[#38BDF8]'
                    : 'text-[#94A3B8] hover:text-[#E2E8F0]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Vessel Table */}
      <div className="flex-1 overflow-auto border border-[#203247] rounded bg-[#050A12]">
        <table className="w-full text-left border-collapse text-[11px] font-mono">
          <thead className="sticky top-0 bg-[#0B1220] border-b border-[#203247] text-[#94A3B8] text-[10px] uppercase">
            <tr>
              <th className="py-2 px-3">Vessel / IMO</th>
              <th className="py-2 px-2">Class</th>
              <th className="py-2 px-2">Cargo</th>
              <th className="py-2 px-2">Kinematics</th>
              <th className="py-2 px-2">ML / AIS Flags</th>
              <th className="py-2 px-2">Risk</th>
              <th className="py-2 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#203247]/60">
            {displayedVessels.map((v) => {
              const riskColor =
                v.riskLevel === 'critical'
                  ? '#EF4444'
                  : v.riskLevel === 'elevated'
                  ? '#F59E0B'
                  : '#22C55E';
              return (
                <tr
                  key={v.imo}
                  className="hover:bg-[#101B2D]/60 transition-colors"
                >
                  <td className="py-1.5 px-3">
                    <div className="font-semibold text-[#E2E8F0]">{v.name}</div>
                    <div className="text-[9px] text-[#64748B]">
                      {v.imo} · {v.flag}
                    </div>
                  </td>
                  <td className="py-1.5 px-2 text-[#94A3B8]">{v.type}</td>
                  <td className="py-1.5 px-2 text-[#E2E8F0]">{v.cargoGrade}</td>
                  <td className="py-1.5 px-2 text-[#94A3B8] tabular-nums">
                    {v.speed.toFixed(1)} kn · {Math.round(v.heading)}°
                    <div className="text-[9px] text-[#64748B]">
                      {v.lat.toFixed(2)}°, {v.lon.toFixed(2)}°
                    </div>
                  </td>
                  <td className="py-1.5 px-2">
                    {v.aisFlags.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {v.aisFlags.map((f, idx) => (
                          <span
                            key={idx}
                            title={f.description}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] text-[9px]"
                          >
                            <AlertTriangle size={9} />
                            {f.type} ({Math.round(f.confidence * 100)}%)
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[10px] text-[#64748B]">Clean AIS</span>
                    )}
                  </td>
                  <td className="py-1.5 px-2">
                    <span
                      className="px-1.5 py-0.5 rounded text-[9px] uppercase font-semibold border"
                      style={{
                        color: riskColor,
                        borderColor: `${riskColor}44`,
                        backgroundColor: `${riskColor}15`,
                      }}
                    >
                      {v.riskLevel}
                    </span>
                  </td>
                  <td className="py-1.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          flyTo(v.lat, v.lon, 1.75);
                          onSelectVessel(v);
                        }}
                        title="Focus vessel on 3D globe"
                        className="p-1 rounded bg-[#101B2D] border border-[#203247] text-[#38BDF8] hover:border-[#38BDF8]"
                      >
                        <Crosshair size={11} />
                      </button>
                      <button
                        onClick={() => openVesselInspection(v.imo)}
                        title="Open 3D Tanker Inspection"
                        className="p-1 rounded bg-[#101B2D] border border-[#203247] text-[#14B8A6] hover:border-[#14B8A6]"
                      >
                        <Box size={11} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
