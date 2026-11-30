// ============================================================
// ChokepointLayer.tsx — 3D Maritime Chokepoint Beacons & Heatmap
// ============================================================

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Chokepoint } from '../../types';
import {
  GLOBE_RADIUS,
  getSurfaceOrientation,
  latLonToVector3,
} from '../../utils/geo3d';
import { useAppStore } from '../../stores/useAppStore';

interface ChokepointLayerProps {
  chokepoints: Chokepoint[];
  selectedChokepoint: Chokepoint | null;
  onChokepointClick: (cp: Chokepoint) => void;
}

const RISK_HEX: Record<string, string> = {
  normal: '#22C55E',
  elevated: '#F59E0B',
  critical: '#EF4444',
};

function ChokepointBeacon({
  cp,
  isSelected,
  showHeatmap,
  onClick,
}: {
  cp: Chokepoint;
  isSelected: boolean;
  showHeatmap: boolean;
  onClick: () => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const color = RISK_HEX[cp.riskLevel] ?? '#38BDF8';
  const pos = latLonToVector3(cp.lat, cp.lon, GLOBE_RADIUS * 1.01);
  const quat = getSurfaceOrientation(cp.lat, cp.lon, 0);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 2.5) * 0.22;
    ringRef.current.scale.set(pulse, pulse, 1);
  });

  // Ring orientation: RingGeometry lies in XY plane, so rotateX(-PI/2) aligns it with tangent XZ
  const tangentQuat = quat.clone().multiply(
    new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
  );

  return (
    <group>
      {/* Core Beacon Sphere */}
      <mesh
        position={pos}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[isSelected ? 0.017 : 0.013, 16, 16]} />
        <meshBasicMaterial color={isSelected ? '#38BDF8' : color} />
      </mesh>

      {/* Pulsing Risk Ring */}
      <mesh ref={ringRef} position={pos} quaternion={tangentQuat}>
        <ringGeometry args={[0.022, 0.03, 32]} />
        <meshBasicMaterial
          color={color}
          side={THREE.DoubleSide}
          transparent
          opacity={cp.riskLevel === 'critical' ? 0.85 : 0.55}
        />
      </mesh>

      {/* Optional Congestion Heatmap Disc */}
      {showHeatmap && (
        <mesh position={pos} quaternion={tangentQuat}>
          <circleGeometry args={[0.04 + (cp.disruptionRiskScore / 100) * 0.05, 32]} />
          <meshBasicMaterial
            color={color}
            side={THREE.DoubleSide}
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Compact Tactical Label */}
      <Html
        position={latLonToVector3(cp.lat, cp.lon, GLOBE_RADIUS * 1.032)}
        center
        distanceFactor={3.5}
        style={{ pointerEvents: 'auto' }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold whitespace-nowrap border transition-colors ${
            isSelected
              ? 'bg-[#101B2D] border-[#38BDF8] text-[#38BDF8]'
              : 'bg-[#050A12]/90 border-[#203247] text-[#E2E8F0] hover:border-[#38BDF8]'
          }`}
        >
          <span>{cp.shortName}</span>
          <span className="ml-1" style={{ color }}>
            {cp.disruptionRiskScore}
          </span>
        </button>
      </Html>
    </group>
  );
}

export function ChokepointLayer({
  chokepoints,
  selectedChokepoint,
  onChokepointClick,
}: ChokepointLayerProps) {
  const showChokepoints = useAppStore((s) => s.layers.chokepoints);
  const showHeatmap = useAppStore((s) => s.layers.heatmap);

  if (!showChokepoints) return null;

  return (
    <group>
      {chokepoints.map((cp) => (
        <ChokepointBeacon
          key={cp.id}
          cp={cp}
          isSelected={selectedChokepoint?.id === cp.id}
          showHeatmap={showHeatmap}
          onClick={() => onChokepointClick(cp)}
        />
      ))}
    </group>
  );
}
