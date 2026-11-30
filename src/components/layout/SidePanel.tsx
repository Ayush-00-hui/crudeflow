// ============================================================
// SidePanel — Collapsible right-side panel with tabs
// ============================================================

import { useState } from 'react';
import type { ComponentType } from 'react';
import { Zap, Radio, BarChart2, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Alert, ScenarioShock } from '../../types';
import type { ScenarioImpact } from '../../hooks/useScenarioSimulator';
import { ScenarioPanel } from '../simulator/ScenarioPanel';
import { IntelFeed } from '../intelligence/IntelFeed';
import { AnalyticsPanel } from '../analytics/AnalyticsPanel';

type PanelTab = 'scenario' | 'intel' | 'analytics';

interface SidePanelProps {
  alerts: Alert[];
  scenarios: ScenarioShock[];
  activeScenario: ScenarioShock | null;
  impact: ScenarioImpact | null;
  onActivateScenario: (id: string) => void;
  onClearScenario: () => void;
}

const TABS: { id: PanelTab; label: string; icon: ComponentType<{ size: number }> }[] = [
  { id: 'scenario', label: 'What-If', icon: Zap },
  { id: 'intel', label: 'Intel', icon: Radio },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
];

export function SidePanel({
  alerts,
  scenarios,
  activeScenario,
  impact,
  onActivateScenario,
  onClearScenario,
}: SidePanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>('intel');
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div className="relative shrink-0 w-8 border-l border-white/5 bg-black/60 flex flex-col items-center pt-4">
        <button
          onClick={() => setCollapsed(false)}
          className="p-1.5 hover:bg-white/10 rounded transition-colors text-zinc-500 hover:text-white"
        >
          <ChevronLeft size={12} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative shrink-0 w-80 border-l border-white/5 bg-black/60 backdrop-blur-xl flex flex-col overflow-hidden">
      {/* Collapse button */}
      <button
        onClick={() => setCollapsed(true)}
        className="absolute top-3 right-2 p-1 hover:bg-white/10 rounded transition-colors text-zinc-600 hover:text-zinc-400 z-10"
      >
        <ChevronRight size={10} />
      </button>

      {/* Tab nav */}
      <div className="flex border-b border-white/5 shrink-0">
        {TABS.map(tab => {
          const Icon = tab.icon;
          const hasNotification = tab.id === 'intel' && alerts.some(a => a.severity === 'critical');
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[9px] font-mono font-bold uppercase tracking-widest
                transition-colors relative
                ${activeTab === tab.id
                  ? 'text-white border-b border-cyan-500 bg-white/3'
                  : 'text-zinc-600 hover:text-zinc-400'
                }
              `}
            >
              <Icon size={10} />
              {tab.label}
              {hasNotification && (
                <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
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
    </div>
  );
}
