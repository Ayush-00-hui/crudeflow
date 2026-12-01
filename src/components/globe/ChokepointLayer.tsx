// ============================================================
// ChokepointLayer.tsx — 3D Maritime Chokepoint Beacons & WebGL Labels
// Uses GPU Sprite labels (no DOM portal unmount races, auto-occludes)
// ============================================================

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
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
  normal: '#34D399',
  elevated: '#F6B94B',
  critical: '#F45B69',
};

function createLabelTexture(
  shortName: string,
  score: number,
  color: string,
  isSelected: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 64);
  ctx.fillStyle = isSelected ? 'rgba(17, 30, 44, 0.94)' : 'rgba(7, 13, 21, 0.90)';
  ctx.strokeStyle = isSelected ? '#38C8EC' : '#223548';
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.roundRect(12, 10, 232, 44, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F0F4F8';
  ctx.fillText(shortName, 24, 33);

  const scoreText = String(score);
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillStyle = color;
  const textWidth = ctx.measureText(scoreText).width;
  ctx.fillText(scoreText, 232 - textWidth, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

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
  const color = RISK_HEX[cp.riskLevel] ?? '#38C8EC';
  const pos = latLonToVector3(cp.lat, cp.lon, GLOBE_RADIUS * 1.01);
  const labelPos = latLonToVector3(cp.lat, cp.lon, GLOBE_RADIUS * 1.055);
  const quat = getSurfaceOrientation(cp.lat, cp.lon, 0);

  const labelTexture = useMemo(
    () => createLabelTexture(cp.shortName, cp.disruptionRiskScore, color, isSelected),
    [cp.shortName, cp.disruptionRiskScore, color, isSelected]
  );

  useEffect(() => () => labelTexture.dispose(), [labelTexture]);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 2.5) * 0.22;
    ringRef.current.scale.set(pulse, pulse, 1);
  });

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
        <meshBasicMaterial color={isSelected ? '#38C8EC' : color} />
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

      {/* GPU Sprite Label (auto-occludes behind globe) */}
      <sprite
        position={labelPos}
        scale={[0.24, 0.06, 1]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <spriteMaterial map={labelTexture} transparent depthWrite={false} />
      </sprite>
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
