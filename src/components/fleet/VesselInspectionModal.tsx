// ============================================================
// VesselInspectionModal.tsx — Lazy-loaded 3D Tanker Inspection
// Procedural representative tanker model + live telemetry
// ============================================================

import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { X, AlertTriangle, Navigation, Anchor } from 'lucide-react';
import type { DetectedAnomaly, Vessel } from '../../types';
import { mlClient } from '../../services/mlClient';
import { formatCargo, formatEta, formatSpeed } from '../../utils/formatters';

interface VesselInspectionModalProps {
  vessel: Vessel;
  onClose: () => void;
}

function TankerModel({ riskColor }: { riskColor: string }) {
  return (
    <group position={[0, 0.15, 0]}>
      {/* Main Hull */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.1, 0.42, 4.6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Red Lower Boot-top */}
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[1.12, 0.14, 4.62]} />
        <meshStandardMaterial color="#7f1d1d" metalness={0.3} roughness={0.6} />
      </mesh>
      {/* Tapered Bow */}
      <mesh position={[0, 0.02, 2.55]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.78, 0.42, 0.78]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} />
      </mesh>
      {/* Main Cargo Deck */}
      <mesh position={[0, 0.22, 0.1]}>
        <boxGeometry args={[1.02, 0.04, 4.2]} />
        <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.55} />
      </mesh>
      {/* Deck Cargo Piping Manifold */}
      {[-0.22, 0, 0.22].map((x, idx) => (
        <mesh key={idx} position={[x, 0.28, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 3.2, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
        </mesh>
      ))}
      {/* Aft Superstructure / Bridge */}
      <mesh position={[0, 0.58, -1.65]}>
        <boxGeometry args={[0.88, 0.68, 0.75]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.2} roughness={0.45} />
      </mesh>
      {/* Bridge Wings */}
      <mesh position={[0, 0.78, -1.55]}>
        <boxGeometry args={[1.22, 0.12, 0.32]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.25} roughness={0.4} />
      </mesh>
      {/* Funnel */}
      <mesh position={[0, 0.72, -2.1]}>
        <cylinderGeometry args={[0.14, 0.18, 0.5, 16]} />
        <meshStandardMaterial color={riskColor} metalness={0.4} roughness={0.45} />
      </mesh>
      {/* Radar Mast */}
      <mesh position={[0, 1.12, -1.65]}>
        <cylinderGeometry args={[0.02, 0.04, 0.45, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

export default function VesselInspectionModal({
  vessel,
  onClose,
}: VesselInspectionModalProps) {
  const [anomaly, setAnomaly] = useState<DetectedAnomaly | null>(null);

  useEffect(() => {
    mlClient.getVesselAnomalies(vessel.imo).then(setAnomaly).catch(() => {});
  }, [vessel.imo]);

  const riskColor =
    vessel.riskLevel === 'critical'
      ? '#EF4444'
      : vessel.riskLevel === 'elevated'
      ? '#F59E0B'
      : '#22C55E';

  return (
    <div
      role="dialog"
      aria-label={`3D Inspection: ${vessel.name}`}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-4xl h-[540px] rounded-md bg-[#0B1220] border border-[#203247] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#203247] bg-[#101B2D] shrink-0">
          <div className="flex items-center gap-2.5">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: riskColor }}
            />
            <span className="font-display text-sm font-bold text-[#E2E8F0]">
              {vessel.name}
            </span>
            <span className="text-[11px] font-mono text-[#94A3B8]">
              {vessel.imo} · {vessel.type} · {vessel.flag}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close 3D inspection"
            className="p-1 rounded text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#0B1220]"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {/* 3D Viewport */}
          <div className="md:col-span-2 relative bg-[#050A12]">
            <Canvas camera={{ position: [4.2, 2.2, 4.5], fov: 40 }}>
              <color attach="background" args={['#050A12']} />
              <ambientLight intensity={0.7} />
              <directionalLight position={[5, 8, 4]} intensity={1.8} />
              <directionalLight position={[-4, 3, -5]} intensity={0.5} color="#38BDF8" />

              <TankerModel riskColor={riskColor} />

              {/* Subtle Ocean Plane */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
                <planeGeometry args={[28, 28]} />
                <meshStandardMaterial
                  color="#071628"
                  metalness={0.65}
                  roughness={0.25}
                />
              </mesh>
              <gridHelper args={[24, 24, '#1e3a5f', '#0f2035']} position={[0, -0.09, 0]} />

              <OrbitControls enablePan={false} minDistance={2.8} maxDistance={9} />
            </Canvas>

            <div className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded bg-[#0B1220]/90 border border-[#203247] text-[9px] font-mono text-[#94A3B8]">
              Representative procedural 3D tanker model · Drag to orbit, scroll to zoom
            </div>
          </div>

          {/* Telemetry & Anomaly Sidebar */}
          <div className="border-t md:border-t-0 md:border-l border-[#203247] p-3.5 overflow-y-auto space-y-3 text-[11px] font-mono bg-[#0B1220]">
            <div className="p-2.5 rounded bg-[#050A12] border border-[#203247] space-y-1.5">
              <div className="text-[10px] text-[#38BDF8] uppercase tracking-wider">
                Live Kinematics
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Position:</span>
                <span className="text-[#E2E8F0]">
                  {vessel.lat.toFixed(3)}°, {vessel.lon.toFixed(3)}°
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Speed / HDG:</span>
                <span className="text-[#E2E8F0]">
                  {formatSpeed(vessel.speed)} · {Math.round(vessel.heading)}°
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">ETA:</span>
                <span className="text-[#E2E8F0]">{formatEta(vessel.etaDays)}</span>
              </div>
            </div>

            <div className="p-2.5 rounded bg-[#050A12] border border-[#203247] space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] text-[#14B8A6] uppercase tracking-wider">
                <Anchor size={11} />
                <span>Cargo &amp; Voyage</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Grade:</span>
                <span className="text-[#E2E8F0]">{vessel.cargoGrade}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Volume:</span>
                <span className="text-[#E2E8F0]">{formatCargo(vessel.cargoVolume)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-[#94A3B8] pt-1">
                <Navigation size={10} className="text-[#38BDF8] shrink-0" />
                <span className="truncate">
                  {vessel.originPort} → {vessel.destinationRefinery}
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded bg-[#050A12] border border-[#203247] space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] text-[#F59E0B] uppercase tracking-wider">
                <AlertTriangle size={11} />
                <span>ML Anomaly Assessment</span>
              </div>
              {anomaly ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Anomaly Score:</span>
                    <span className="text-[#EF4444] font-bold">
                      {(anomaly.anomalyScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A3B8] leading-relaxed">
                    {anomaly.description}
                  </p>
                  <div className="text-[10px] text-[#38BDF8]">
                    {anomaly.recommendation}
                  </div>
                </>
              ) : vessel.aisFlags.length > 0 ? (
                vessel.aisFlags.map((f, i) => (
                  <div key={i} className="text-[10px] text-[#F59E0B]">
                    {f.type}: {f.description}
                  </div>
                ))
              ) : (
                <div className="text-[10px] text-[#22C55E]">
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
