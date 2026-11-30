// ============================================================
// MaritimeRoutes.tsx — Spherical Shipping Corridors & Flow Particles
// ============================================================

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { SHIPPING_LANES } from '../../data/mockVessels';
import { buildSphericalRoutePoints, GLOBE_RADIUS } from '../../utils/geo3d';
import { useAppStore } from '../../stores/useAppStore';

interface MaritimeRoutesProps {
  activeScenarioTargetChokepoint?: string;
}

const LANE_COLORS: Record<string, string> = {
  normal: '#14B8A6',
  elevated: '#F59E0B',
  critical: '#EF4444',
};

export function MaritimeRoutes({ activeScenarioTargetChokepoint }: MaritimeRoutesProps) {
  const showRoutes = useAppStore((s) => s.layers.routes);
  const selectedRouteId = useAppStore((s) => s.selectedRouteId);
  const setSelectedRouteId = useAppStore((s) => s.setSelectedRouteId);

  const particlesRef = useRef<THREE.Points>(null);

  const lanesData = useMemo(() => {
    return SHIPPING_LANES.map((lane) => {
      const pts = buildSphericalRoutePoints(
        lane.waypoints,
        GLOBE_RADIUS * 1.005,
        16
      );
      const isAlt = lane.id.includes('cape');
      return {
        lane,
        pts,
        isAlt,
      };
    });
  }, []);

  // Build particle buffer: 6 particles per lane
  const PARTICLES_PER_LANE = 6;
  const totalParticles = lanesData.length * PARTICLES_PER_LANE;

  const particlePositions = useMemo(
    () => new Float32Array(totalParticles * 3),
    [totalParticles]
  );

  const particleGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    return g;
  }, [particlePositions]);

  useEffect(() => () => particleGeom.dispose(), [particleGeom]);

  useFrame(({ clock }) => {
    if (!showRoutes || !particlesRef.current) return;
    const t = clock.getElapsedTime();
    const attr = particleGeom.getAttribute('position') as THREE.BufferAttribute;

    let idx = 0;
    for (const { lane, pts } of lanesData) {
      if (pts.length < 2) continue;
      const speed = 0.04 + (lane.volumeMbbd / 20) * 0.04;
      for (let p = 0; p < PARTICLES_PER_LANE; p++) {
        const progress = (t * speed + p / PARTICLES_PER_LANE + lane.animationOffset * 0.01) % 1;
        const floatIdx = progress * (pts.length - 1);
        const i0 = Math.floor(floatIdx);
        const i1 = Math.min(pts.length - 1, i0 + 1);
        const frac = floatIdx - i0;

        const x = pts[i0].x + (pts[i1].x - pts[i0].x) * frac;
        const y = pts[i0].y + (pts[i1].y - pts[i0].y) * frac;
        const z = pts[i0].z + (pts[i1].z - pts[i0].z) * frac;
        attr.setXYZ(idx, x * 1.002, y * 1.002, z * 1.002);
        idx++;
      }
    }
    attr.needsUpdate = true;
  });

  if (!showRoutes) return null;

  return (
    <group>
      {lanesData.map(({ lane, pts, isAlt }) => {
        const isSelected = selectedRouteId === lane.id;
        const isScenarioHit =
          Boolean(activeScenarioTargetChokepoint) &&
          (lane.id.includes(activeScenarioTargetChokepoint!) ||
            (activeScenarioTargetChokepoint === 'bab-el-mandeb' &&
              lane.id === 'persian-gulf-europe') ||
            (activeScenarioTargetChokepoint === 'hormuz' &&
              lane.id.startsWith('persian-gulf')));

        const color = isSelected
          ? '#38BDF8'
          : isScenarioHit
          ? '#EF4444'
          : LANE_COLORS[lane.riskLevel] ?? '#14B8A6';

        return (
          <Line
            key={lane.id}
            points={pts}
            color={color}
            lineWidth={isSelected || isScenarioHit ? 2.2 : 1.25}
            transparent
            opacity={isSelected || isScenarioHit ? 0.92 : 0.45}
            dashed={isAlt}
            dashSize={0.03}
            gapSize={0.02}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedRouteId(isSelected ? null : lane.id);
            }}
          />
        );
      })}

      {/* Animated Flow Particles */}
      <points ref={particlesRef} geometry={particleGeom}>
        <pointsMaterial
          color="#38BDF8"
          size={0.014}
          transparent
          opacity={0.85}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
