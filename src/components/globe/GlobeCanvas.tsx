// ============================================================
// GlobeCanvas.tsx — Primary 3D Earth Viewport + Postprocessing + 2D Fallback
// ============================================================

import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { EffectComposer, Bloom, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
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

  if (viewMode === '2d' || webglError) {
    return (
      <div className="relative w-full h-full bg-[#03070D]">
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
    <div className="relative w-full h-full bg-[#03070D] overflow-hidden select-none">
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
        <color attach="background" args={['#03070D']} />

        <ambientLight intensity={dayNight ? 0.55 : 1.15} color="#cbd5e1" />
        <directionalLight position={[4, 2, 3]} intensity={dayNight ? 1.85 : 0.9} color="#f8fafc" />
        <directionalLight position={[-3, -2, -3]} intensity={0.35} color="#38C8EC" />

        {graphicsPreset !== 'low' && (
          <Stars radius={30} depth={25} count={850} factor={2.1} saturation={0} fade />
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

        {graphicsPreset === 'high' && (
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.32}
              luminanceThreshold={0.78}
              luminanceSmoothing={0.25}
              mipmapBlur
            />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        )}
      </Canvas>

      {/* Map Legend */}
      <div className="absolute bottom-3 left-3 z-10 hidden sm:flex items-center gap-3 px-3 py-1.5 rounded bg-[#070D15]/90 border border-[#223548] text-[11px] font-mono text-[#A0B0C3] backdrop-blur-md">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#34D399]" /> Normal
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#F6B94B]" /> Elevated
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#F45B69]" /> Critical
        </span>
        <span className="text-[#223548]">|</span>
        <span className="text-[#718096]">ORBIT: DRAG · ZOOM: SCROLL</span>
      </div>

      <ChokepointDrawer chokepoint={selectedChokepoint} onClose={onCloseChokepoint} />
      <VesselDrawer vessel={selectedVessel} onClose={onCloseVessel} />
    </div>
  );
}
