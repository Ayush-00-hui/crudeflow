// ============================================================
// VesselInspectionModal.tsx — 3D Tanker Digital Twin Inspection
// Procedural ocean shader, camera presets, wireframe & live ML telemetry
// ============================================================

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';
import { X, AlertTriangle, Navigation, Anchor, Box } from 'lucide-react';
import type { DetectedAnomaly, Vessel } from '../../types';
import { mlClient } from '../../services/mlClient';
import { formatCargo, formatEta, formatSpeed } from '../../utils/formatters';
import { oceanVertexShader, oceanFragmentShader } from '../../shaders/oceanShader';

interface VesselInspectionModalProps {
  vessel: Vessel;
  onClose: () => void;
}

type CameraPresetKey = 'default' | 'bow' | 'stern' | 'side' | 'top';

const CAMERA_PRESETS: Record<CameraPresetKey, [number, number, number]> = {
  default: [4.2, 2.2, 4.5],
  bow: [1.6, 1.3, 4.8],
  stern: [-1.8, 1.5, -4.6],
  side: [5.2, 1.1, 0.2],
  top: [0.1, 6.2, 0.1],
};

function TankerDigitalTwin({
  riskColor,
  wireframe,
}: {
  riskColor: string;
  wireframe: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.z = Math.sin(t * 0.9) * 0.018;
    groupRef.current.rotation.x = Math.cos(t * 0.7) * 0.012;
    groupRef.current.position.y = 0.14 + Math.sin(t * 1.1) * 0.025;
  });

  return (
    <group ref={groupRef} position={[0, 0.14, 0]}>
      {/* Main Hull */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.1, 0.42, 4.6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} wireframe={wireframe} />
      </mesh>
      {/* Boot-top */}
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[1.12, 0.14, 4.62]} />
        <meshStandardMaterial color="#7f1d1d" metalness={0.3} roughness={0.6} wireframe={wireframe} />
      </mesh>
      {/* Bow */}
      <mesh position={[0, 0.02, 2.55]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.78, 0.42, 0.78]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} wireframe={wireframe} />
      </mesh>
      {/* Cargo Deck */}
      <mesh position={[0, 0.22, 0.1]}>
        <boxGeometry args={[1.02, 0.04, 4.2]} />
        <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.55} wireframe={wireframe} />
      </mesh>
      {/* Piping Manifold */}
      {[-0.22, 0, 0.22].map((x, idx) => (
        <mesh key={idx} position={[x, 0.28, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 3.2, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} wireframe={wireframe} />
        </mesh>
      ))}
      {/* Bridge */}
      <mesh position={[0, 0.58, -1.65]}>
        <boxGeometry args={[0.88, 0.68, 0.75]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.2} roughness={0.45} wireframe={wireframe} />
      </mesh>
      {/* Bridge Wings & Navigation Lights */}
      <mesh position={[0, 0.78, -1.55]}>
        <boxGeometry args={[1.22, 0.12, 0.32]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.25} roughness={0.4} wireframe={wireframe} />
      </mesh>
      <mesh position={[-0.62, 0.86, -1.55]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color="#F45B69" />
      </mesh>
      <mesh position={[0.62, 0.86, -1.55]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color="#34D399" />
      </mesh>
      {/* Funnel */}
      <mesh position={[0, 0.72, -2.1]}>
        <cylinderGeometry args={[0.14, 0.18, 0.5, 16]} />
        <meshStandardMaterial color={riskColor} metalness={0.4} roughness={0.45} wireframe={wireframe} />
      </mesh>
      {/* Radar Mast */}
      <mesh position={[0, 1.12, -1.65]}>
        <cylinderGeometry args={[0.02, 0.04, 0.45, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} wireframe={wireframe} />
      </mesh>
    </group>
  );
}

function ProceduralOcean() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDeepColor: { value: new THREE.Color('#030914') },
          uShallowColor: { value: new THREE.Color('#0B2239') },
          uSkyColor: { value: new THREE.Color('#38C8EC') },
        },
        vertexShader: oceanVertexShader,
        fragmentShader: oceanFragmentShader,
        transparent: true,
      }),
    []
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} material={mat}>
      <planeGeometry args={[44, 44, 72, 72]} />
    </mesh>
  );
}

function InspectionCameraRig({ preset }: { preset: { key: CameraPresetKey; seq: number } }) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  useEffect(() => {
    const target = CAMERA_PRESETS[preset.key];
    gsap.to(camera.position, {
      x: target[0],
      y: target[1],
      z: target[2],
      duration: 0.75,
      ease: 'power2.out',
      onUpdate: () => {
        camera.lookAt(0, 0.25, 0);
        controlsRef.current?.update();
      },
    });
  }, [preset, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      target={[0, 0.25, 0]}
      enablePan={false}
      minDistance={2.6}
      maxDistance={10}
    />
  );
}

export default function VesselInspectionModal({
  vessel,
  onClose,
}: VesselInspectionModalProps) {
  const [anomaly, setAnomaly] = useState<DetectedAnomaly | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [preset, setPreset] = useState<{ key: CameraPresetKey; seq: number }>({
    key: 'default',
    seq: 0,
  });

  useEffect(() => {
    mlClient.getVesselAnomalies(vessel.imo).then(setAnomaly).catch(() => {});
  }, [vessel.imo]);

  const riskColor =
    vessel.riskLevel === 'critical'
      ? '#F45B69'
      : vessel.riskLevel === 'elevated'
      ? '#F6B94B'
      : '#34D399';

  return (
    <div
      role="dialog"
      aria-label={`3D Digital Twin: ${vessel.name}`}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-5xl h-[580px] rounded-md bg-[#0C1521] border border-[#223548] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#223548] bg-[#070D15] shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: riskColor }} />
            <span className="font-display text-sm font-bold text-[#F0F4F8]">
              {vessel.name}
            </span>
            <span className="text-xs font-mono text-[#A0B0C3]">
              {vessel.imo} · {vessel.type} · {vessel.flag}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setWireframe((w) => !w)}
              className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono border ${
                wireframe
                  ? 'bg-[#111E2C] border-[#38C8EC] text-[#38C8EC]'
                  : 'border-[#223548] text-[#A0B0C3] hover:text-[#F0F4F8]'
              }`}
            >
              <Box size={11} />
              Wireframe
            </button>
            <button
              onClick={onClose}
              aria-label="Close 3D inspection"
              className="p-1 rounded text-[#A0B0C3] hover:text-[#F0F4F8] hover:bg-[#111E2C]"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {/* 3D Viewport */}
          <div className="md:col-span-2 relative bg-[#03070D]">
            {/* Camera Preset Bar */}
            <div className="absolute top-3 left-3 z-10 flex items-center gap-1 rounded bg-[#070D15]/90 border border-[#223548] p-1">
              {(
                [
                  { key: 'default', label: 'Reset' },
                  { key: 'bow', label: 'Bow' },
                  { key: 'stern', label: 'Stern' },
                  { key: 'side', label: 'Side' },
                  { key: 'top', label: 'Top' },
                ] as { key: CameraPresetKey; label: string }[]
              ).map((p) => (
                <button
                  key={p.key}
                  onClick={() => setPreset((prev) => ({ key: p.key, seq: prev.seq + 1 }))}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                    preset.key === p.key
                      ? 'bg-[#111E2C] text-[#38C8EC]'
                      : 'text-[#A0B0C3] hover:text-[#F0F4F8]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <Canvas camera={{ position: [4.2, 2.2, 4.5], fov: 40 }}>
              <color attach="background" args={['#03070D']} />
              <fog attach="fog" args={['#03070D', 10, 26]} />
              <ambientLight intensity={0.65} />
              <directionalLight position={[5, 8, 4]} intensity={1.85} />
              <directionalLight position={[-4, 3, -5]} intensity={0.5} color="#38C8EC" />

              <TankerDigitalTwin riskColor={riskColor} wireframe={wireframe} />
              <ProceduralOcean />
              <InspectionCameraRig preset={preset} />
            </Canvas>

            <div className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded bg-[#070D15]/90 border border-[#223548] text-[10px] font-mono text-[#A0B0C3]">
              Representative procedural 3D tanker asset (not an exact CAD replica)
            </div>
          </div>

          {/* Telemetry & Anomaly Sidebar */}
          <div className="border-t md:border-t-0 md:border-l border-[#223548] p-4 overflow-y-auto space-y-3 text-xs font-mono bg-[#070D15]">
            <div className="p-3 rounded bg-[#0C1521] border border-[#223548] space-y-1.5">
              <div className="text-[11px] text-[#38C8EC] uppercase tracking-wider">
                Live Kinematics
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0B0C3]">Position:</span>
                <span className="text-[#F0F4F8]">
                  {vessel.lat.toFixed(3)}°, {vessel.lon.toFixed(3)}°
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0B0C3]">Speed / HDG:</span>
                <span className="text-[#F0F4F8]">
                  {formatSpeed(vessel.speed)} · {Math.round(vessel.heading)}°
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0B0C3]">ETA:</span>
                <span className="text-[#F0F4F8]">{formatEta(vessel.etaDays)}</span>
              </div>
            </div>

            <div className="p-3 rounded bg-[#0C1521] border border-[#223548] space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#2DD4BF] uppercase tracking-wider">
                <Anchor size={12} />
                <span>Cargo &amp; Voyage</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0B0C3]">Grade:</span>
                <span className="text-[#F0F4F8]">{vessel.cargoGrade}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0B0C3]">Volume:</span>
                <span className="text-[#F0F4F8]">{formatCargo(vessel.cargoVolume)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[#A0B0C3] pt-1">
                <Navigation size={11} className="text-[#38C8EC] shrink-0" />
                <span className="truncate">
                  {vessel.originPort} → {vessel.destinationRefinery}
                </span>
              </div>
            </div>

            <div className="p-3 rounded bg-[#0C1521] border border-[#223548] space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#F6B94B] uppercase tracking-wider">
                <AlertTriangle size={12} />
                <span>ML Anomaly Assessment</span>
              </div>
              {anomaly ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-[#A0B0C3]">Anomaly Score:</span>
                    <span className="text-[#F45B69] font-bold">
                      {(anomaly.anomalyScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-[11px] text-[#A0B0C3] leading-relaxed font-sans">
                    {anomaly.description}
                  </p>
                  <div className="text-[11px] text-[#38C8EC] font-sans">
                    {anomaly.recommendation}
                  </div>
                </>
              ) : vessel.aisFlags.length > 0 ? (
                vessel.aisFlags.map((f, i) => (
                  <div key={i} className="text-[11px] text-[#F6B94B] font-sans">
                    {f.type}: {f.description}
                  </div>
                ))
              ) : (
                <div className="text-[11px] text-[#34D399] font-sans">
                  No kinematic or AIS anomalies detected.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
