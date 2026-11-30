// ============================================================
// App.tsx — CRUDEFLOW 2.0 Command Centre Root Assembly
// ============================================================

import { Suspense, lazy, useState } from 'react';
import type { TimeHorizon } from './types';
import { useLiveTelemetry } from './hooks/useLiveTelemetry';
import { useScenarioSimulator } from './hooks/useScenarioSimulator';
import { useChokepointInspector } from './hooks/useChokepointInspector';
import { useVesselInspector } from './hooks/useVesselInspector';
import { CommandBar } from './components/commandbar/CommandBar';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { SidePanel } from './components/layout/SidePanel';
import { SettingsPanel } from './components/layout/SettingsPanel';
import { GlobeCanvas } from './components/globe/GlobeCanvas';
import { BottomAnalyticsDock } from './components/analytics/BottomAnalyticsDock';
import { MOCK_CHOKEPOINTS } from './data/mockChokepoints';
import { useAppStore } from './stores/useAppStore';

const VesselInspectionModal = lazy(
  () => import('./components/fleet/VesselInspectionModal')
);

function App() {
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>('live');

  const inspectionVesselImo = useAppStore((s) => s.inspectionVesselImo);
  const openVesselInspection = useAppStore((s) => s.openVesselInspection);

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

  const { selectedChokepoint, openChokepoint, closeChokepoint } =
    useChokepointInspector();
  const { selectedVessel, openVessel, closeVessel } = useVesselInspector();

  const effectiveRiskScore = impact
    ? Math.min(100, globalRiskScore + activeScenario!.brentDeltaPct * 0.8)
    : globalRiskScore;

  const inspectedVessel = inspectionVesselImo
    ? vessels.find((v) => v.imo === inspectionVesselImo) ?? null
    : null;

  return (
    <div className="h-screen w-screen flex flex-col bg-[#050A12] text-[#E2E8F0] overflow-hidden font-sans">
      {/* Active Crisis Simulation Banner */}
      {activeScenario && (
        <div className="bg-[#F59E0B]/10 border-b border-[#F59E0B]/30 px-4 py-1.5 flex items-center justify-between shrink-0 z-50">
          <div className="flex items-center gap-2 text-[10px] font-mono min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse shrink-0" />
            <span className="text-[#F59E0B] font-bold uppercase tracking-widest shrink-0">
              SIMULATION ACTIVE:
            </span>
            <span className="text-[#E2E8F0] truncate">{activeScenario.name}</span>
            <span className="text-[#94A3B8] ml-2 hidden md:inline">
              Brent +{activeScenario.brentDeltaPct}% · {activeScenario.shortfallMbbd} Mbbd offline · +
              {activeScenario.transitDelayDays}d avg delay
            </span>
          </div>
          <button
            onClick={clearScenario}
            className="text-[9px] font-mono text-[#94A3B8] hover:text-[#E2E8F0] border border-[#203247] rounded px-2 py-0.5 hover:border-[#38BDF8] transition-colors shrink-0"
          >
            EXIT SIMULATION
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

      {/* Main Command Centre Body */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Navigation Rail */}
        <LeftSidebar />

        {/* Center Workspace + Bottom Analytics Dock */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <div className="flex-1 relative overflow-hidden">
            <GlobeCanvas
              vessels={vessels}
              chokepoints={MOCK_CHOKEPOINTS}
              selectedVessel={selectedVessel}
              selectedChokepoint={selectedChokepoint}
              activeScenario={activeScenario}
              onVesselClick={(vessel) => {
                closeChokepoint();
                openVessel(vessel);
              }}
              onChokepointClick={(cp) => {
                closeVessel();
                openChokepoint(cp);
              }}
              onCloseVessel={closeVessel}
              onCloseChokepoint={closeChokepoint}
            />
          </div>

          <BottomAnalyticsDock
            commodities={commodities}
            vessels={vessels}
            impact={impact}
            onSelectVessel={(v) => {
              closeChokepoint();
              openVessel(v);
            }}
          />
        </div>

        {/* Right Intelligence Panel */}
        <SidePanel
          alerts={alerts}
          vessels={vessels}
          chokepoints={MOCK_CHOKEPOINTS}
          scenarios={scenarios}
          activeScenario={activeScenario}
          impact={impact}
          onActivateScenario={activateScenario}
          onClearScenario={clearScenario}
          onSelectChokepoint={(cp) => {
            closeVessel();
            openChokepoint(cp);
          }}
        />

        {/* System Settings Dialog */}
        <SettingsPanel />
      </div>

      {/* Lazy-loaded 3D Vessel Inspection Modal */}
      {inspectedVessel && (
        <Suspense fallback={null}>
          <VesselInspectionModal
            vessel={inspectedVessel}
            onClose={() => openVesselInspection(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
