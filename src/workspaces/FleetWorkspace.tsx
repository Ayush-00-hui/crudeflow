// ============================================================
// FleetWorkspace.tsx — Dedicated Fleet Intelligence (TanStack Table)
// Sortable, searchable, filterable + CSV export + 3D Digital Twin
// ============================================================

import { useEffect, useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import {
  Ship,
  Search,
  Download,
  Crosshair,
  Box,
  ArrowUpDown,
  AlertTriangle,
} from 'lucide-react';
import type { FleetAnomalySummary, RiskLevel, Vessel, VesselType } from '../types';
import { mlClient } from '../services/mlClient';
import { useAppStore } from '../stores/useAppStore';
import { MetricTile } from '../components/ui/MetricTile';
import { DataSourceBadge } from '../components/ui/DataSourceBadge';
import { formatCargo, formatSpeed } from '../utils/formatters';

interface FleetWorkspaceProps {
  vessels: Vessel[];
  isLiveBackend: boolean;
  onSelectVessel: (v: Vessel) => void;
}

const columnHelper = createColumnHelper<Vessel>();

export default function FleetWorkspace({
  vessels,
  isLiveBackend,
  onSelectVessel,
}: FleetWorkspaceProps) {
  const [summary, setSummary] = useState<FleetAnomalySummary | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | VesselType>('all');

  const setActiveSection = useAppStore((s) => s.setActiveSection);
  const flyTo = useAppStore((s) => s.flyTo);
  const openVesselInspection = useAppStore((s) => s.openVesselInspection);

  useEffect(() => {
    mlClient.getFleetAnomalies().then(setSummary).catch(() => {});
  }, []);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vessels.filter((v) => {
      if (riskFilter !== 'all' && v.riskLevel !== riskFilter) return false;
      if (typeFilter !== 'all' && v.type !== typeFilter) return false;
      if (
        q &&
        !v.name.toLowerCase().includes(q) &&
        !v.imo.toLowerCase().includes(q) &&
        !v.cargoGrade.toLowerCase().includes(q) &&
        !v.flag.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [vessels, search, riskFilter, typeFilter]);

  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: 'Vessel / IMO',
        cell: (info) => {
          const v = info.row.original;
          return (
            <div>
              <div className="font-semibold text-[#F0F4F8]">{v.name}</div>
              <div className="text-[11px] font-mono text-[#718096]">
                {v.imo} · {v.flag}
              </div>
            </div>
          );
        },
      }),
      columnHelper.accessor('type', {
        header: 'Class',
        cell: (info) => (
          <span className="font-mono text-xs text-[#A0B0C3]">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('cargoGrade', {
        header: 'Cargo',
        cell: (info) => {
          const v = info.row.original;
          return (
            <div>
              <div className="text-xs text-[#F0F4F8]">{v.cargoGrade}</div>
              <div className="text-[11px] font-mono text-[#718096]">
                {formatCargo(v.cargoVolume)}
              </div>
            </div>
          );
        },
      }),
      columnHelper.accessor('speed', {
        header: 'Kinematics',
        cell: (info) => {
          const v = info.row.original;
          return (
            <div className="font-mono text-xs text-[#A0B0C3]">
              <div>
                {formatSpeed(v.speed)} · {Math.round(v.heading)}°
              </div>
              <div className="text-[11px] text-[#718096]">
                {v.lat.toFixed(2)}°, {v.lon.toFixed(2)}°
              </div>
            </div>
          );
        },
      }),
      columnHelper.accessor((row) => row.aisFlags.length, {
        id: 'flags',
        header: 'ML / AIS Indicators',
        cell: (info) => {
          const flags = info.row.original.aisFlags;
          if (flags.length === 0) {
            return <span className="text-xs font-mono text-[#718096]">Clean AIS</span>;
          }
          return (
            <div className="flex flex-wrap gap-1">
              {flags.map((f, i) => (
                <span
                  key={i}
                  title={f.description}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#F6B94B]/10 border border-[#F6B94B]/30 text-[#F6B94B] text-[10px] font-mono"
                >
                  <AlertTriangle size={10} />
                  {f.type} ({Math.round(f.confidence * 100)}%)
                </span>
              ))}
            </div>
          );
        },
      }),
      columnHelper.accessor('riskLevel', {
        header: 'Risk',
        cell: (info) => {
          const lvl = info.getValue();
          const color =
            lvl === 'critical' ? '#F45B69' : lvl === 'elevated' ? '#F6B94B' : '#34D399';
          return (
            <span
              className="px-2 py-0.5 rounded text-[11px] font-mono uppercase font-semibold border"
              style={{
                color,
                borderColor: `${color}44`,
                backgroundColor: `${color}15`,
              }}
            >
              {lvl}
            </span>
          );
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: (info) => {
          const v = info.row.original;
          return (
            <div className="flex items-center justify-end gap-1.5">
              <button
                onClick={() => {
                  setActiveSection('overview');
                  flyTo(v.lat, v.lon, 1.75);
                  onSelectVessel(v);
                }}
                title="Focus vessel on 3D globe"
                className="p-1.5 rounded bg-[#111E2C] border border-[#223548] text-[#38C8EC] hover:border-[#38C8EC]"
              >
                <Crosshair size={13} />
              </button>
              <button
                onClick={() => openVesselInspection(v.imo)}
                title="Open 3D Vessel Digital Twin"
                className="p-1.5 rounded bg-[#111E2C] border border-[#223548] text-[#2DD4BF] hover:border-[#2DD4BF]"
              >
                <Box size={13} />
              </button>
            </div>
          );
        },
      }),
    ],
    [flyTo, onSelectVessel, openVesselInspection, setActiveSection]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const handleExportCsv = () => {
    const header = ['IMO', 'Name', 'Type', 'Flag', 'Cargo', 'Speed_kn', 'Heading', 'Lat', 'Lon', 'Risk', 'AIS_Flags'];
    const rows = filteredData.map((v) => [
      v.imo,
      `"${v.name}"`,
      v.type,
      `"${v.flag}"`,
      `"${v.cargoGrade}"`,
      v.speed.toFixed(1),
      Math.round(v.heading),
      v.lat.toFixed(4),
      v.lon.toFixed(4),
      v.riskLevel,
      v.aisFlags.length,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crudeflow-fleet-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const flaggedCount =
    summary?.flaggedVessels ?? vessels.filter((v) => v.aisFlags.length > 0).length;

  return (
    <div className="h-full flex flex-col p-4 md:p-6 gap-4 overflow-hidden bg-[#03070D]">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2.5">
            <Ship size={18} className="text-[#38C8EC]" />
            <h1 className="font-display text-lg font-bold text-[#F0F4F8]">
              Fleet Intelligence &amp; Anomaly Detection
            </h1>
            <DataSourceBadge mode={isLiveBackend ? 'backend-sim' : 'offline-demo'} />
          </div>
          <p className="text-xs text-[#A0B0C3] mt-1">
            Isolation Forest &amp; kinematic AIS screening. Anomaly scores indicate statistical deviation, not verified illegal activity.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0C1521] border border-[#223548] hover:border-[#38C8EC] text-xs font-mono text-[#F0F4F8]"
        >
          <Download size={13} className="text-[#38C8EC]" />
          Export CSV
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        <MetricTile label="Active Fleet" value={vessels.length} sublabel="Tracked tankers" />
        <MetricTile
          label="Flagged Vessels"
          value={flaggedCount}
          accent="#F6B94B"
          sublabel="Kinematic / AIS flags"
        />
        <MetricTile
          label="Anomaly Rate"
          value={`${(summary?.anomalyRatePct ?? (vessels.length ? (flaggedCount / vessels.length) * 100 : 0)).toFixed(1)}%`}
          accent="#F45B69"
          sublabel="Isolation Forest output"
        />
        <MetricTile
          label="Critical Vessels"
          value={vessels.filter((v) => v.riskLevel === 'critical').length}
          accent="#F45B69"
          sublabel="Immediate review"
        />
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="relative">
          <Search
            size={13}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#718096]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by IMO, vessel name, cargo, or flag..."
            className="pl-8 pr-3 py-1.5 rounded bg-[#0C1521] border border-[#223548] text-xs text-[#F0F4F8] placeholder-[#718096] focus:outline-none focus:border-[#38C8EC] w-72"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded bg-[#0C1521] border border-[#223548] p-0.5">
            {(['all', 'critical', 'elevated', 'normal'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setRiskFilter(lvl)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono uppercase transition-colors ${
                  riskFilter === lvl
                    ? 'bg-[#111E2C] text-[#38C8EC]'
                    : 'text-[#A0B0C3] hover:text-[#F0F4F8]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center rounded bg-[#0C1521] border border-[#223548] p-0.5">
            {(['all', 'VLCC', 'Suezmax', 'Aframax', 'MR'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors ${
                  typeFilter === t
                    ? 'bg-[#111E2C] text-[#2DD4BF]'
                    : 'text-[#A0B0C3] hover:text-[#F0F4F8]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TanStack Virtual/Sortable Table */}
      <div className="flex-1 overflow-auto rounded border border-[#223548] bg-[#0C1521]">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-[#070D15] border-b border-[#223548] text-[11px] font-mono uppercase text-[#A0B0C3]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className="py-2.5 px-3 cursor-pointer select-none hover:text-[#F0F4F8]"
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() && <ArrowUpDown size={11} />}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[#182737]">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-[#111E2C] transition-colors">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="py-2.5 px-3">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
