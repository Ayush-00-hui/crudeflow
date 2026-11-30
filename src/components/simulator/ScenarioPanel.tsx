// ============================================================
// ScenarioPanel — What-If AI Disruption Simulator
// ============================================================


import { Zap, X, AlertTriangle, Navigation, TrendingDown, Shield, Wind } from 'lucide-react';
import type { ScenarioShock } from '../../types';
import type { ScenarioImpact } from '../../hooks/useScenarioSimulator';
import { StatusBadge } from '../ui/StatusBadge';
import { formatPrice, formatPct } from '../../utils/formatters';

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
    <div className="bg-white/3 rounded-lg p-2.5 border border-white/5">
      <div className="text-[8px] font-mono text-zinc-500 uppercase tracking-wider mb-1">{label}</div>
      <div className="text-sm font-mono font-black" style={{ color }}>{value}</div>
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
  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <Zap size={12} className="text-amber-500" />
          <span className="text-[10px] font-mono font-bold text-white uppercase tracking-widest">
            What-If Simulator
          </span>
        </div>
        {activeScenario && (
          <button
            onClick={onClear}
            className="text-[9px] font-mono text-red-400 hover:text-red-300 flex items-center gap-1 border border-red-500/30 rounded px-2 py-0.5 hover:border-red-400/50 transition-colors"
          >
            <X size={9} />
            CLEAR
          </button>
        )}
      </div>

      {/* Active scenario impact */}
      {impact && activeScenario && (
        <div className="p-3 border-b border-amber-500/20 bg-amber-500/5 shrink-0">
          <div className="flex items-center gap-1.5 mb-2">
            <StatusBadge level={activeScenario.severity} pulse />
            <span className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-widest">
              Active Shock: {activeScenario.shortName}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <ImpactMetric
              label="Brent Proj."
              value={formatPrice(impact.brentPrice)}
              color="#ef4444"
            />
            <ImpactMetric
              label="Brent Δ"
              value={formatPct(activeScenario.brentDeltaPct)}
              color="#ef4444"
            />
            <ImpactMetric
              label="Freight ×"
              value={`${impact.freightMultiplier.toFixed(1)}×`}
              color="#f59e0b"
            />
            <ImpactMetric
              label="Delay"
              value={impact.transitDelayDays > 0 ? `+${impact.transitDelayDays}d` : 'None'}
              color="#f59e0b"
            />
            <ImpactMetric
              label="Shortfall"
              value={`${impact.shortfallMbbd} Mbbd`}
              color="#ef4444"
            />
            <ImpactMetric
              label="Econ. Impact"
              value={`$${impact.totalCostBillion.toFixed(0)}B/yr`}
              color="#ef4444"
            />
          </div>
        </div>
      )}

      {/* Scenario cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <div className="text-[9px] font-mono text-zinc-600 uppercase tracking-widest mb-2">
          Select a Shock Scenario
        </div>
        {scenarios.map(scenario => {
          const isActive = activeScenario?.id === scenario.id;
          const Icon = ICON_MAP[scenario.icon] ?? Zap;
          return (
            <button
              key={scenario.id}
              onClick={() => onActivate(scenario.id)}
              className={`
                w-full text-left rounded-lg p-3 border transition-all duration-200 group
                ${isActive
                  ? 'border-amber-500/50 bg-amber-500/10'
                  : 'border-white/5 bg-white/2 hover:border-white/15 hover:bg-white/5'
                }
              `}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Icon
                  size={11}
                  className={isActive
                    ? scenario.severity === 'critical' ? 'text-red-400' : 'text-amber-400'
                    : 'text-zinc-500 group-hover:text-zinc-300'
                  }
                />
                <span className={`text-[10px] font-mono font-bold ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'}`}>
                  {scenario.shortName}
                </span>
                <StatusBadge level={scenario.severity} size="sm" />
              </div>
              <p className="text-[9px] text-zinc-600 leading-relaxed group-hover:text-zinc-500 line-clamp-2">
                {scenario.description}
              </p>
              <div className="flex items-center gap-3 mt-1.5">
                <span className="text-[9px] font-mono text-red-400">
                  Brent {formatPct(scenario.brentDeltaPct)}
                </span>
                <span className="text-[9px] font-mono text-amber-400">
                  {scenario.shortfallMbbd} Mbbd offline
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
