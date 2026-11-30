// ============================================================
// App.tsx — Root application assembly
// ============================================================

import { useState } from 'react';
import type { TimeHorizon } from './types';
import { useLiveTelemetry } from './hooks/useLiveTelemetry';
import { useScenarioSimulator } from './hooks/useScenarioSimulator';
import { useChokepointInspector } from './hooks/useChokepointInspector';
import { useVesselInspector } from './hooks/useVesselInspector';
import { CommandBar } from './components/commandbar/CommandBar';
import { MaritimeMap } from './components/map/MaritimeMap';
import { SidePanel } from './components/layout/SidePanel';
import { MOCK_CHOKEPOINTS } from './data/mockChokepoints';

function App() {
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>('live');

  const {
    activeScenario,
    impact,
    scenarios,
    activateScenario,
    clearScenario,
  } = useScenarioSimulator(84.27, 81.54);

  const { commodities, vessels, alerts, globalRiskScore } = useLiveTelemetry({
    scenarioBrentDelta: activeScenario?.brentDeltaPct ?? 0,
    scenarioActive: activeScenario !== null,
    scenarioSeverity: activeScenario?.severity,
  });

  const { selectedChokepoint, openChokepoint, closeChokepoint } = useChokepointInspector();
  const { selectedVessel, openVessel, closeVessel } = useVesselInspector();

  const effectiveRiskScore = impact
    ? Math.min(100, globalRiskScore + activeScenario!.brentDeltaPct * 0.8)
    : globalRiskScore;

  return (
    <div className="h-screen w-screen flex flex-col bg-black overflow-hidden font-sans">
      {/* Scenario active banner */}
      {activeScenario && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-1.5 flex items-center justify-between shrink-0 z-50">
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-amber-400 font-bold uppercase tracking-widest">
              SIMULATION ACTIVE:
            </span>
            <span className="text-amber-300">{activeScenario.name}</span>
            <span className="text-zinc-500 ml-2">
              Brent Δ +{activeScenario.brentDeltaPct}% · {activeScenario.shortfallMbbd} Mbbd offline · +{activeScenario.transitDelayDays}d avg delay
            </span>
          </div>
          <button
            onClick={clearScenario}
            className="text-[9px] font-mono text-zinc-500 hover:text-white border border-white/10 rounded px-2 py-0.5 hover:border-white/30 transition-colors"
          >
            CLEAR SIMULATION
          </button>
        </div>
      )}

      {/* Top Command Bar */}
      <CommandBar
        commodities={commodities}
        globalRiskScore={effectiveRiskScore}
        vesselCount={vessels.length}
        timeHorizon={timeHorizon}
        onTimeHorizonChange={setTimeHorizon}
      />

      {/* Main workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Maritime Map — centerpiece */}
        <div className="flex-1 relative">
          <MaritimeMap
            vessels={vessels}
            chokepoints={MOCK_CHOKEPOINTS}
            onVesselClick={vessel => { closeChokepoint(); openVessel(vessel); }}
            onChokepointClick={cp => { closeVessel(); openChokepoint(cp); }}
            selectedVessel={selectedVessel}
            selectedChokepoint={selectedChokepoint}
            onCloseVessel={closeVessel}
            onCloseChokepoint={closeChokepoint}
          />
        </div>

        {/* Right Side Panel */}
        <SidePanel
          alerts={alerts}
          scenarios={scenarios}
          activeScenario={activeScenario}
          impact={impact}
          onActivateScenario={activateScenario}
          onClearScenario={clearScenario}
        />
      </div>
    </div>
  );
}

export default App;
