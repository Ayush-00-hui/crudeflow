// ============================================================
// GlobeCanvas.tsx — Primary 3D Earth Viewport + 2D Fallback
// ============================================================

import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import type { Chokepoint, ScenarioShock, Vessel } from '../../types';
import { useAppStore } from '../../stores/useAppStore';
import { EarthMesh } from './EarthMesh';
import { Atmosphere } from './Atmosphere';
import { CameraController } from './CameraController';
import { VesselLayer } from './VesselLayer';
import { MaritimeRoutes } from './MaritimeRoutes';
import { ChokepointLayer } from './ChokepointLayer';
import { RiskOverlay } from './RiskOverlay';
import { GlobeControls } from './GlobeControls';
import { MaritimeMap } from '../map/MaritimeMap';
import { VesselDrawer } from '../map/VesselDrawer';
import { ChokepointDrawer } from '../map/ChokepointDrawer';

interface GlobeCanvasProps {
  vessels: Vessel[];
  chokepoints: Chokepoint[];
  selectedVessel: Vessel | null;
  selectedChokepoint: Chokepoint | null;
  activeScenario: ScenarioShock | null;
  onVesselClick: (vessel: Vessel) => void;
  onChokepointClick: (cp: Chokepoint) => void;
  onCloseVessel: () => void;
  onCloseChokepoint: () => void;
}

export function GlobeCanvas({
  vessels,
  chokepoints,
  selectedVessel,
  selectedChokepoint,
  activeScenario,
  onVesselClick,
  onChokepointClick,
  onCloseVessel,
  onCloseChokepoint,
}: GlobeCanvasProps) {
  const viewMode = useAppStore((s) => s.viewMode);
  const graphicsPreset = useAppStore((s) => s.graphicsPreset);
  const dayNight = useAppStore((s) => s.layers.dayNight);
  const flyTo = useAppStore((s) => s.flyTo);
  const [webglError, setWebglError] = useState(false);

  const dpr: [number, number] =
    graphicsPreset === 'high' ? [1, 2] : graphicsPreset === 'medium' ? [1, 1.5] : [1, 1];

  const handleVesselSelect = (v: Vessel) => {
    flyTo(v.lat, v.lon, 1.75);
    onVesselClick(v);
  };

  const handleChokepointSelect = (cp: Chokepoint) => {
    flyTo(cp.lat, cp.lon, 1.65);
    onChokepointClick(cp);
  };

  // 2D Tactical Map Mode or WebGL fallback
  if (viewMode === '2d' || webglError) {
    return (
      <div className="relative w-full h-full bg-[#050A12]">
        <GlobeControls />
        <MaritimeMap
          vessels={vessels}
          chokepoints={chokepoints}
          onVesselClick={onVesselClick}
          onChokepointClick={onChokepointClick}
          selectedVessel={selectedVessel}
          selectedChokepoint={selectedChokepoint}
          onCloseVessel={onCloseVessel}
          onCloseChokepoint={onCloseChokepoint}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#050A12] overflow-hidden select-none">
      <GlobeControls />

      <Canvas
        dpr={dpr}
        camera={{ fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: graphicsPreset !== 'low', powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setWebglError(true);
          });
        }}
      >
        <color attach="background" args={['#050A12']} />

        {/* Solar & Fill Lighting */}
        <ambientLight intensity={dayNight ? 0.55 : 1.15} color="#cbd5e1" />
        <directionalLight position={[4, 2, 3]} intensity={dayNight ? 1.85 : 0.9} color="#f8fafc" />
        <directionalLight position={[-3, -2, -3]} intensity={0.35} color="#38BDF8" />

        {graphicsPreset !== 'low' && (
          <Stars radius={30} depth={25} count={900} factor={2.2} saturation={0} fade />
        )}

        <Suspense fallback={null}>
          <EarthMesh />
          <Atmosphere />
          <MaritimeRoutes
            activeScenarioTargetChokepoint={activeScenario?.targetChokepoint}
          />
          <ChokepointLayer
            chokepoints={chokepoints}
            selectedChokepoint={selectedChokepoint}
            onChokepointClick={handleChokepointSelect}
          />
          <VesselLayer
            vessels={vessels}
            selectedVessel={selectedVessel}
            onVesselClick={handleVesselSelect}
          />
          <RiskOverlay chokepoints={chokepoints} activeScenario={activeScenario} />
        </Suspense>

        <CameraController />
      </Canvas>

      {/* Bottom-left Legend / Status Strip */}
      <div className="absolute bottom-3 left-3 z-10 hidden sm:flex items-center gap-3 px-3 py-1.5 rounded bg-[#0B1220]/90 border border-[#203247] text-[10px] font-mono text-[#94A3B8] backdrop-blur-md">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#22C55E]" /> Normal
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" /> Elevated
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#EF4444]" /> Critical
        </span>
        <span className="text-[#203247]">|</span>
        <span>DRAG TO ORBIT · SCROLL TO ZOOM</span>
      </div>

      {/* Drawers */}
      <ChokepointDrawer chokepoint={selectedChokepoint} onClose={onCloseChokepoint} />
      <VesselDrawer vessel={selectedVessel} onClose={onCloseVessel} />
    </div>
  );
}
