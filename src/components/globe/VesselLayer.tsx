// ============================================================
// VesselLayer.tsx — GPU-Instanced 3D Tanker Fleet Layer
// ============================================================

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Vessel } from '../../types';
import {
  GLOBE_RADIUS,
  getSurfaceOrientation,
  latLonToVector3,
} from '../../utils/geo3d';
import { useAppStore } from '../../stores/useAppStore';

interface VesselLayerProps {
  vessels: Vessel[];
  selectedVessel: Vessel | null;
  onVesselClick: (vessel: Vessel) => void;
}

const RISK_COLORS: Record<string, THREE.Color> = {
  normal: new THREE.Color('#22C55E'),
  elevated: new THREE.Color('#F59E0B'),
  critical: new THREE.Color('#EF4444'),
};

/**
 * Create a lightweight low-poly oil tanker hull geometry oriented with
 * bow along +Z, deck along +Y, and beam along X.
 */
function createTankerHullGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  // Top-down hull silhouette (X = beam, Y = length -> rotated to XZ)
  shape.moveTo(0, 0.58);     // Bow tip
  shape.lineTo(0.18, 0.28);  // Bow shoulder
  shape.lineTo(0.2, -0.46);  // Parallel midbody
  shape.lineTo(0.14, -0.55); // Stern quarter
  shape.lineTo(-0.14, -0.55);
  shape.lineTo(-0.2, -0.46);
  shape.lineTo(-0.18, 0.28);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: false,
  });
  // Rotate so extrusion is along +Y and bow points along +Z
  geom.rotateX(-Math.PI / 2);
  geom.center();
  return geom;
}

export function VesselLayer({
  vessels,
  selectedVessel,
  onVesselClick,
}: VesselLayerProps) {
  const showVessels = useAppStore((s) => s.layers.vessels);
  const vesselFilter = useAppStore((s) => s.vesselFilter);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { camera } = useThree();

  const hullGeom = useMemo(() => createTankerHullGeometry(), []);
  useEffect(() => () => hullGeom.dispose(), [hullGeom]);

  const filteredVessels = useMemo(() => {
    const q = vesselFilter.search.trim().toLowerCase();
    return vessels.filter((v) => {
      if (vesselFilter.riskLevel !== 'all' && v.riskLevel !== vesselFilter.riskLevel) {
        return false;
      }
      if (vesselFilter.type !== 'all' && v.type !== vesselFilter.type) {
        return false;
      }
      if (
        q &&
        !v.name.toLowerCase().includes(q) &&
        !v.imo.toLowerCase().includes(q) &&
        !v.cargoGrade.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [vessels, vesselFilter]);

  // Smoothly interpolated lat/lon state per IMO so telemetry ticks glide
  const interpRef = useRef<Map<string, { lat: number; lon: number; heading: number }>>(
    new Map()
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    const inst = meshRef.current;
    if (!inst || !showVessels) return;

    const camDist = camera.position.length();
    // Adaptive LOD scale: readable markers from orbit, realistic hulls up close
    const baseScale = THREE.MathUtils.clamp(camDist * 0.011, 0.012, 0.036);
    const lerpFactor = Math.min(1, delta * 3.5);

    filteredVessels.forEach((v, i) => {
      let current = interpRef.current.get(v.imo);
      if (!current) {
        current = { lat: v.lat, lon: v.lon, heading: v.heading };
        interpRef.current.set(v.imo, current);
      } else {
        current.lat += (v.lat - current.lat) * lerpFactor;
        current.lon += (v.lon - current.lon) * lerpFactor;
        current.heading += (v.heading - current.heading) * lerpFactor;
      }

      const pos = latLonToVector3(current.lat, current.lon, GLOBE_RADIUS * 1.009);
      const quat = getSurfaceOrientation(current.lat, current.lon, current.heading);

      const isSelected = selectedVessel?.imo === v.imo;
      const isHovered = hoveredIdx === i;
      const scaleMult = isSelected ? 1.55 : isHovered ? 1.3 : 1.0;

      dummy.position.copy(pos);
      dummy.quaternion.copy(quat);
      dummy.scale.setScalar(baseScale * scaleMult);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);

      const col =
        v.aisFlags.length > 0 && v.riskLevel === 'normal'
          ? RISK_COLORS.elevated
          : RISK_COLORS[v.riskLevel] ?? RISK_COLORS.normal;
      inst.setColorAt(i, col);
    });

    inst.count = filteredVessels.length;
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  });

  if (!showVessels || filteredVessels.length === 0) return null;

  const hoveredVessel = hoveredIdx !== null ? filteredVessels[hoveredIdx] : null;
  const selectedPos = selectedVessel
    ? latLonToVector3(selectedVessel.lat, selectedVessel.lon, GLOBE_RADIUS * 1.012)
    : null;

  return (
    <group>
      <instancedMesh
        ref={meshRef}
        args={[hullGeom, undefined, Math.max(filteredVessels.length, 64)]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined && filteredVessels[e.instanceId]) {
            onVesselClick(filteredVessels[e.instanceId]);
          }
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined) {
            setHoveredIdx(e.instanceId);
            document.body.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          setHoveredIdx(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <meshStandardMaterial
          roughness={0.35}
          metalness={0.45}
          emissive="#111827"
          emissiveIntensity={0.4}
        />
      </instancedMesh>

      {/* Selection Beacon Ring */}
      {selectedVessel && selectedPos && (
        <mesh
          position={selectedPos}
          quaternion={getSurfaceOrientation(
            selectedVessel.lat,
            selectedVessel.lon,
            selectedVessel.heading
          )}
        >
          <ringGeometry args={[0.024, 0.032, 32]} />
          <meshBasicMaterial
            color="#38BDF8"
            side={THREE.DoubleSide}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}

      {/* Hover Telemetry Tooltip */}
      {hoveredVessel && (
        <Html
          position={latLonToVector3(
            hoveredVessel.lat,
            hoveredVessel.lon,
            GLOBE_RADIUS * 1.035
          )}
          center
          style={{ pointerEvents: 'none' }}
        >
          <div className="px-2.5 py-1.5 rounded bg-[#0B1220]/95 border border-[#203247] shadow-xl whitespace-nowrap">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-[#E2E8F0]">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor:
                    hoveredVessel.riskLevel === 'critical'
                      ? '#EF4444'
                      : hoveredVessel.riskLevel === 'elevated'
                      ? '#F59E0B'
                      : '#22C55E',
                }}
              />
              <span>{hoveredVessel.name}</span>
              <span className="text-[#94A3B8] font-normal">({hoveredVessel.type})</span>
            </div>
            <div className="text-[9px] font-mono text-[#94A3B8] mt-0.5">
              {hoveredVessel.cargoGrade} · {hoveredVessel.speed.toFixed(1)} kn · HDG{' '}
              {Math.round(hoveredVessel.heading)}°
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
