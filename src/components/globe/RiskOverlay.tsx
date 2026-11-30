// ============================================================
// RiskOverlay.tsx — Active Crisis & Geopolitical Risk Zones
// ============================================================

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Chokepoint, ScenarioShock } from '../../types';
import {
  GLOBE_RADIUS,
  getSurfaceOrientation,
  latLonToVector3,
} from '../../utils/geo3d';
import { useAppStore } from '../../stores/useAppStore';

interface RiskOverlayProps {
  chokepoints: Chokepoint[];
  activeScenario: ScenarioShock | null;
}

export function RiskOverlay({ chokepoints, activeScenario }: RiskOverlayProps) {
  const showRiskOverlay = useAppStore((s) => s.layers.riskOverlay);
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    const s = 1 + Math.sin(clock.getElapsedTime() * 3.0) * 0.15;
    pulseRef.current.scale.set(s, s, 1);
  });

  if (!showRiskOverlay && !activeScenario) return null;

  const targetCp = activeScenario?.targetChokepoint
    ? chokepoints.find((c) => c.id === activeScenario.targetChokepoint)
    : null;

  if (!targetCp) return null;

  const pos = latLonToVector3(targetCp.lat, targetCp.lon, GLOBE_RADIUS * 1.008);
  const quat = getSurfaceOrientation(targetCp.lat, targetCp.lon, 0).multiply(
    new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))
  );

  return (
    <group>
      <mesh ref={pulseRef} position={pos} quaternion={quat}>
        <ringGeometry args={[0.06, 0.085, 48]} />
        <meshBasicMaterial
          color="#EF4444"
          side={THREE.DoubleSide}
          transparent
          opacity={0.7}
          depthWrite={false}
        />
      </mesh>
      <mesh position={pos} quaternion={quat}>
        <circleGeometry args={[0.06, 48]} />
        <meshBasicMaterial
          color="#EF4444"
          side={THREE.DoubleSide}
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
