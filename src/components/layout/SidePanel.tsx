// ============================================================
// SidePanel.tsx — Collapsible Right Intelligence Panel
// ============================================================

import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import {
  Zap,
  Radio,
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Anchor,
  ShieldAlert,
} from 'lucide-react';
import type { Alert, Chokepoint, ScenarioShock, Vessel } from '../../types';
import type { ScenarioImpact } from '../../hooks/useScenarioSimulator';
import { ScenarioPanel } from '../simulator/ScenarioPanel';
import { IntelFeed } from '../intelligence/IntelFeed';
import { AnalyticsPanel } from '../analytics/AnalyticsPanel';
import { useAppStore } from '../../stores/useAppStore';

type PanelTab = 'scenario' | 'intel' | 'analytics';

interface SidePanelProps {
  alerts: Alert[];
  vessels: Vessel[];
  chokepoints: Chokepoint[];
  scenarios: ScenarioShock[];
  activeScenario: ScenarioShock | null;
  impact: ScenarioImpact | null;
  onActivateScenario: (id: string) => void;
  onClearScenario: () => void;
  onSelectChokepoint: (cp: Chokepoint) => void;
}

const TABS: { id: PanelTab; label: string; icon: ComponentType<{ size: number }> }[] = [
  { id: 'intel', label: 'Intel', icon: Radio },
  { id: 'scenario', label: 'What-If', icon: Zap },
  { id: 'analytics', label: 'Metrics', icon: BarChart2 },
];

export function SidePanel({
  alerts,
  vessels,
  chokepoints,
  scenarios,
  activeScenario,
  impact,
  onActivateScenario,
  onClearScenario,
  onSelectChokepoint,
}: SidePanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>('intel');
  const rightPanelOpen = useAppStore((s) => s.rightPanelOpen);
  const setRightPanelOpen = useAppStore((s) => s.setRightPanelOpen);
  const activeSection = useAppStore((s) => s.activeSection);
  const setBottomDockTab = useAppStore((s) => s.setBottomDockTab);
  const flyTo = useAppStore((s) => s.flyTo);

  useEffect(() => {
    if (activeSection === 'simulator') setActiveTab('scenario');
    else if (activeSection === 'intel') setActiveTab('intel');
  }, [activeSection]);

  const suspiciousCount = vessels.filter(
    (v) => v.riskLevel !== 'normal' || v.aisFlags.length > 0
  ).length;

  if (!rightPanelOpen) {
    return (
      <div className="relative shrink-0 w-9 border-l border-[#203247] bg-[#0B1220] flex flex-col items-center pt-3 z-20">
        <button
          onClick={() => setRightPanelOpen(true)}
          aria-label="Open intelligence panel"
          className="p-1.5 hover:bg-[#101B2D] rounded transition-colors text-[#94A3B8] hover:text-[#E2E8F0]"
        >
          <ChevronLeft size={14} />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Intelligence Panel"
      className="relative shrink-0 w-80 xl:w-96 border-l border-[#203247] bg-[#0B1220] flex flex-col overflow-hidden z-20"
    >
      {/* Top Quick-Status Strip: Chokepoints & Suspicious Vessels */}
      <div className="px-3 py-2 border-b border-[#203247] bg-[#050A12] shrink-0 space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <button
            onClick={() => setBottomDockTab('fleet')}
            className="flex items-center gap-1.5 text-[#F59E0B] hover:underline"
          >
            <ShieldAlert size={11} />
            <span>{suspiciousCount} Suspicious Vessels</span>
          </button>
          <button
            onClick={() => setRightPanelOpen(false)}
            aria-label="Collapse intelligence panel"
            className="p-0.5 rounded text-[#64748B] hover:text-[#E2E8F0] hover:bg-[#101B2D]"
          >
            <ChevronRight size={13} />
          </button>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {chokepoints.map((cp) => {
            const color =
              cp.riskLevel === 'critical'
                ? '#EF4444'
                : cp.riskLevel === 'elevated'
                ? '#F59E0B'
                : '#22C55E';
            return (
              <button
                key={cp.id}
                onClick={() => {
                  flyTo(cp.lat, cp.lon, 1.65);
                  onSelectChokepoint(cp);
                }}
                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#101B2D] border border-[#203247] hover:border-[#38BDF8] text-[9px] font-mono text-[#E2E8F0] shrink-0"
                title={`Focus ${cp.name}`}
              >
                <Anchor size={8} style={{ color }} />
                <span>{cp.shortName}</span>
                <span style={{ color }}>{cp.disruptionRiskScore}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab nav */}
      <div className="flex border-b border-[#203247] shrink-0 bg-[#0B1220]">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const hasNotification =
            tab.id === 'intel' && alerts.some((a) => a.severity === 'critical');
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-mono font-semibold uppercase tracking-wider transition-colors relative ${
                activeTab === tab.id
                  ? 'text-[#38BDF8] border-b-2 border-[#38BDF8] bg-[#101B2D]/60'
                  : 'text-[#94A3B8] hover:text-[#E2E8F0]'
              }`}
            >
              <Icon size={11} />
              {tab.label}
              {hasNotification && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Panel content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'scenario' && (
          <ScenarioPanel
            scenarios={scenarios}
            activeScenario={activeScenario}
            impact={impact}
            onActivate={onActivateScenario}
            onClear={onClearScenario}
          />
        )}
        {activeTab === 'intel' && <IntelFeed alerts={alerts} />}
        {activeTab === 'analytics' && <AnalyticsPanel impact={impact} />}
      </div>
    </aside>
  );
}
