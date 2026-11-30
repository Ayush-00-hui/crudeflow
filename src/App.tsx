// ============================================================
// App.tsx — CRUDEFLOW 3.0 Project Ocean Command Root
// ============================================================

import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { Toaster, toast } from 'sonner';
import type { TimeHorizon } from './types';
import { useLiveTelemetry } from './hooks/useLiveTelemetry';
import { useScenarioSimulator } from './hooks/useScenarioSimulator';
import { useChokepointInspector } from './hooks/useChokepointInspector';
import { useVesselInspector } from './hooks/useVesselInspector';
import { CommandBar } from './components/commandbar/CommandBar';
import { CommandPalette } from './components/commandbar/CommandPalette';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { SidePanel } from './components/layout/SidePanel';
import { SettingsPanel } from './components/layout/SettingsPanel';
import { StatusBar } from './components/layout/StatusBar';
import { GlobeCanvas } from './components/globe/GlobeCanvas';
import { BottomAnalyticsDock } from './components/analytics/BottomAnalyticsDock';
import { useAppStore } from './stores/useAppStore';

const VesselInspectionModal = lazy(() => import('./components/fleet/VesselInspectionModal'));
const FleetWorkspace = lazy(() => import('./workspaces/FleetWorkspace'));
const ChokepointWorkspace = lazy(() => import('./workspaces/ChokepointWorkspace'));
const MarketsWorkspace = lazy(() => import('./workspaces/MarketsWorkspace'));
const RiskWorkspace = lazy(() => import('./workspaces/RiskWorkspace'));
const SupplyChainWorkspace = lazy(() => import('./workspaces/SupplyChainWorkspace'));
const IntelligenceWorkspace = lazy(() => import('./workspaces/IntelligenceWorkspace'));

function WorkspaceFallback() {
  return (
    <div className="h-full w-full flex items-center justify-center bg-[#03070D] text-xs font-mono text-[#A0B0C3]">
      Initializing workspace...
    </div>
  );
}

function App() {
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>('live');

  const activeSection = useAppStore((s) => s.activeSection);
  const presentationMode = useAppStore((s) => s.presentationMode);
  const rightPanelOpen = useAppStore((s) => s.rightPanelOpen);
  const setRightPanelOpen = useAppStore((s) => s.setRightPanelOpen);
  const setSidebarCollapsed = useAppStore((s) => s.setSidebarCollapsed);
  const inspectionVesselImo = useAppStore((s) => s.inspectionVesselImo);
  const openVesselInspection = useAppStore((s) => s.openVesselInspection);
  const muteNonCriticalAlerts = useAppStore((s) => s.muteNonCriticalAlerts);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 768) {
        setSidebarCollapsed(true);
        setRightPanelOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [setRightPanelOpen, setSidebarCollapsed]);

  const {
    activeScenario,
    impact,
    scenarios,
    activateScenario,
    clearScenario,
  } = useScenarioSimulator(84.27, 81.54);

  const {
    commodities,
    vessels,
    chokepoints,
    alerts,
    globalRiskScore,
    isLiveBackend,
    lastUpdated,
  } = useLiveTelemetry({
    scenarioBrentDelta: activeScenario?.brentDeltaPct ?? 0,
    scenarioActive: activeScenario !== null,
    scenarioSeverity: activeScenario?.severity,
  });

  const { selectedChokepoint, openChokepoint, closeChokepoint } =
    useChokepointInspector();
  const { selectedVessel, openVessel, closeVessel } = useVesselInspector();

  // Notify only on newly arriving critical alerts (never on every tick)
  const lastAlertIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!alerts.length) return;
    const newest = alerts[0];
    if (lastAlertIdRef.current && lastAlertIdRef.current !== newest.id) {
      if (newest.severity === 'critical' || !muteNonCriticalAlerts) {
        if (newest.severity === 'critical') {
          toast.error(newest.title, { description: newest.category });
        }
      }
    }
    lastAlertIdRef.current = newest.id;
  }, [alerts, muteNonCriticalAlerts]);

  const effectiveRiskScore = impact
    ? Math.min(100, globalRiskScore + activeScenario!.brentDeltaPct * 0.8)
    : globalRiskScore;

  const inspectedVessel = inspectionVesselImo
    ? vessels.find((v) => v.imo === inspectionVesselImo) ?? null
    : null;

  const isGlobeView = activeSection === 'overview' || activeSection === 'simulator' || activeSection === 'settings';

  return (
    <div className="h-screen w-screen flex flex-col bg-[#03070D] text-[#F0F4F8] overflow-hidden font-sans">
      <Toaster theme="dark" position="bottom-right" richColors />

      {/* Active Crisis Simulation Banner */}
      {activeScenario && (
        <div className="bg-[#F6B94B]/10 border-b border-[#F6B94B]/30 px-4 py-1.5 flex items-center justify-between shrink-0 z-50">
          <div className="flex items-center gap-2 text-xs font-mono min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#F6B94B] animate-pulse shrink-0" />
            <span className="text-[#F6B94B] font-bold uppercase tracking-wider shrink-0">
              SIMULATION ACTIVE:
            </span>
            <span className="text-[#F0F4F8] truncate">{activeScenario.name}</span>
            <span className="text-[#A0B0C3] ml-2 hidden md:inline">
              Brent +{activeScenario.brentDeltaPct}% · {activeScenario.shortfallMbbd} Mbbd offline · +
              {activeScenario.transitDelayDays}d avg delay
            </span>
          </div>
          <button
            onClick={clearScenario}
            className="text-[11px] font-mono text-[#A0B0C3] hover:text-[#F0F4F8] border border-[#223548] rounded px-2 py-0.5 hover:border-[#38C8EC] transition-colors shrink-0"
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
        isLiveBackend={isLiveBackend}
      />

      {/* Main Command Centre Body */}
      <div className="flex flex-1 overflow-hidden relative">
        {!presentationMode && <LeftSidebar />}

        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          {isGlobeView ? (
            <Group orientation="horizontal" className="flex-1 overflow-hidden">
              <Panel defaultSize="74%" minSize="45%" className="flex flex-col overflow-hidden">
                <div className="flex-1 relative overflow-hidden">
                  <GlobeCanvas
                    vessels={vessels}
                    chokepoints={chokepoints}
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

                {!presentationMode && (
                  <BottomAnalyticsDock
                    commodities={commodities}
                    vessels={vessels}
                    impact={impact}
                    onSelectVessel={(v) => {
                      closeChokepoint();
                      openVessel(v);
                    }}
                  />
                )}
              </Panel>

              {!presentationMode && rightPanelOpen && (
                <>
                  <Separator className="w-1 bg-[#182737] hover:bg-[#38C8EC] transition-colors cursor-col-resize" />
                  <Panel defaultSize="26%" minSize="20%" maxSize="40%" className="overflow-hidden">
                    <SidePanel
                      alerts={alerts}
                      vessels={vessels}
                      chokepoints={chokepoints}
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
                  </Panel>
                </>
              )}
            </Group>
          ) : (
            <Suspense fallback={<WorkspaceFallback />}>
              {activeSection === 'fleet' && (
                <FleetWorkspace
                  vessels={vessels}
                  isLiveBackend={isLiveBackend}
                  onSelectVessel={(v) => {
                    closeChokepoint();
                    openVessel(v);
                  }}
                />
              )}
              {activeSection === 'chokepoints' && (
                <ChokepointWorkspace
                  chokepoints={chokepoints}
                  isLiveBackend={isLiveBackend}
                  onSelectChokepoint={(cp) => {
                    closeVessel();
                    openChokepoint(cp);
                  }}
                />
              )}
              {activeSection === 'markets' && (
                <MarketsWorkspace
                  commodities={commodities}
                  activeScenario={activeScenario}
                  impact={impact}
                  isLiveBackend={isLiveBackend}
                />
              )}
              {activeSection === 'risk' && (
                <RiskWorkspace
                  globalRiskScore={effectiveRiskScore}
                  activeScenario={activeScenario}
                />
              )}
              {activeSection === 'supply' && <SupplyChainWorkspace />}
              {activeSection === 'intel' && (
                <IntelligenceWorkspace alerts={alerts} isLiveBackend={isLiveBackend} />
              )}
            </Suspense>
          )}
        </div>

        {/* Collapsed Right Panel Re-open Rail */}
        {isGlobeView && !presentationMode && !rightPanelOpen && (
          <SidePanel
            alerts={alerts}
            vessels={vessels}
            chokepoints={chokepoints}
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
        )}

        <SettingsPanel />
      </div>

      {!presentationMode && (
        <StatusBar isLiveBackend={isLiveBackend} lastUpdated={lastUpdated} />
      )}

      <CommandPalette
        vessels={vessels}
        chokepoints={chokepoints}
        onSelectVessel={(v) => {
          closeChokepoint();
          openVessel(v);
        }}
        onSelectChokepoint={(cp) => {
          closeVessel();
          openChokepoint(cp);
        }}
      />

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
