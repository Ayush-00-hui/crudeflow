// ============================================================
// ScenarioPanel.tsx — Cinematic Crisis Simulator Controls
// Preserves all 6 scenarios + Before/After comparison + Globe fly-to
// ============================================================

import {
  Zap,
  X,
  AlertTriangle,
  Navigation,
  TrendingDown,
  Shield,
  Wind,
  RotateCcw,
} from 'lucide-react';
import type { ScenarioShock } from '../../types';
import type { ScenarioImpact } from '../../hooks/useScenarioSimulator';
import { StatusBadge } from '../ui/StatusBadge';
import { formatPrice, formatPct } from '../../utils/formatters';
import { MOCK_CHOKEPOINTS } from '../../data/mockChokepoints';
import { useAppStore } from '../../stores/useAppStore';

interface ScenarioPanelProps {
  scenarios: ScenarioShock[];
  activeScenario: ScenarioShock | null;
  impact: ScenarioImpact | null;
  onActivate: (id: string) => void;
  onClear: () => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ size: number; className?: string }>> = {
  AlertTriangle,
  Navigation,
  TrendingDown,
  Zap,
  Shield,
  Wind,
};

function ImpactMetric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-[#050A12] rounded p-2 border border-[#203247]">
      <div className="text-[9px] font-mono text-[#94A3B8] uppercase tracking-wider mb-0.5">
        {label}
      </div>
      <div className="text-xs font-mono font-bold tabular-nums" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

export function ScenarioPanel({
  scenarios,
  activeScenario,
  impact,
  onActivate,
  onClear,
}: ScenarioPanelProps) {
  const flyTo = useAppStore((s) => s.flyTo);
  const resetCamera = useAppStore((s) => s.resetCamera);

  const handleSelectScenario = (scenario: ScenarioShock) => {
    const isDeactivating = activeScenario?.id === scenario.id;
    onActivate(scenario.id);
    if (!isDeactivating && scenario.targetChokepoint) {
      const cp = MOCK_CHOKEPOINTS.find((c) => c.id === scenario.targetChokepoint);
      if (cp) {
        flyTo(cp.lat, cp.lon, 1.7);
      }
    }
  };

  const handleExit = () => {
    onClear();
    resetCamera();
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[#0B1220]">
      {/* Header & Control Toolbar */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#203247] shrink-0">
        <div className="flex items-center gap-2">
          <Zap size={13} className="text-[#F59E0B]" />
          <span className="text-[10px] font-mono font-bold text-[#E2E8F0] uppercase tracking-widest">
            Crisis Simulator
          </span>
        </div>
        {activeScenario && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleExit}
              title="Reset simulation & camera"
              className="text-[9px] font-mono text-[#94A3B8] hover:text-[#E2E8F0] flex items-center gap-1 border border-[#203247] rounded px-1.5 py-0.5 hover:bg-[#101B2D]"
            >
              <RotateCcw size={9} />
              RESET
            </button>
            <button
              onClick={onClear}
              className="text-[9px] font-mono text-[#EF4444] hover:text-red-300 flex items-center gap-1 border border-[#EF4444]/40 rounded px-1.5 py-0.5"
            >
              <X size={9} />
              EXIT
            </button>
          </div>
        )}
      </div>

      {/* Before vs After Comparison */}
      {impact && activeScenario && (
        <div className="p-3 border-b border-[#F59E0B]/30 bg-[#101B2D] shrink-0 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <StatusBadge level={activeScenario.severity} pulse />
              <span className="text-[10px] font-mono text-[#F59E0B] font-bold uppercase tracking-wider">
                {activeScenario.shortName}
              </span>
            </div>
            <span className="text-[9px] font-mono text-[#94A3B8]">SIMULATED SHOCK</span>
          </div>

          {/* Before vs After Brent */}
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[#050A12] border border-[#203247] text-[10px] font-mono">
            <div>
              <span className="text-[#64748B]">BASELINE: </span>
              <span className="text-[#94A3B8]">
                {formatPrice(impact.brentPrice - impact.brentDelta)}
              </span>
            </div>
            <span className="text-[#64748B]">→</span>
            <div>
              <span className="text-[#64748B]">PROJECTED: </span>
              <span className="text-[#EF4444] font-bold">
                {formatPrice(impact.brentPrice)} ({formatPct(activeScenario.brentDeltaPct)})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <ImpactMetric
              label="Freight Mult."
              value={`${impact.freightMultiplier.toFixed(1)}×`}
              color="#F59E0B"
            />
            <ImpactMetric
              label="Transit Delay"
              value={impact.transitDelayDays > 0 ? `+${impact.transitDelayDays}d` : 'None'}
              color="#F59E0B"
            />
            <ImpactMetric
              label="Supply Shortfall"
              value={`${impact.shortfallMbbd} Mbbl/d`}
              color="#EF4444"
            />
            <ImpactMetric
              label="Annualized Cost"
              value={`$${impact.totalCostBillion.toFixed(0)}B/yr`}
              color="#EF4444"
            />
          </div>
        </div>
      )}

      {/* Scenario Cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <div className="text-[9px] font-mono text-[#64748B] uppercase tracking-widest mb-1">
          Select Disruption Scenario
        </div>
        {scenarios.map((scenario) => {
          const isActive = activeScenario?.id === scenario.id;
          const Icon = ICON_MAP[scenario.icon] ?? Zap;
          const accentColor =
            scenario.severity === 'critical'
              ? '#EF4444'
              : scenario.severity === 'elevated'
              ? '#F59E0B'
              : '#22C55E';

          return (
            <button
              key={scenario.id}
              onClick={() => handleSelectScenario(scenario)}
              className={`w-full text-left p-2.5 rounded border transition-colors ${
                isActive
                  ? 'bg-[#101B2D] border-[#F59E0B]'
                  : 'bg-[#050A12] border-[#203247] hover:border-[#38BDF8]/60 hover:bg-[#101B2D]/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon size={13} className="shrink-0 text-[#F59E0B]" />
                  <span className="text-[11px] font-semibold text-[#E2E8F0] truncate">
                    {scenario.name}
                  </span>
                </div>
                <span
                  className="text-[10px] font-mono font-bold shrink-0"
                  style={{ color: accentColor }}
                >
                  +{scenario.brentDeltaPct}%
                </span>
              </div>
              <p className="text-[10px] text-[#94A3B8] mt-1 leading-relaxed line-clamp-2">
                {scenario.description}
              </p>
              <div className="flex items-center gap-3 mt-1.5 text-[9px] font-mono text-[#64748B]">
                <span>-{scenario.shortfallMbbd} Mbbl/d</span>
                {scenario.transitDelayDays > 0 && (
                  <span>+{scenario.transitDelayDays}d delay</span>
                )}
                <span>{scenario.freightMultiplier}× freight</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
