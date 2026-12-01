// ============================================================
// CameraController.tsx — OrbitControls + GSAP Fly-To + Idle Orbit
// ============================================================

import { useCallback, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import * as THREE from 'three';
import { latLonToVector3 } from '../../utils/geo3d';
import { useAppStore } from '../../stores/useAppStore';

const DEFAULT_LAT = 22;
const DEFAULT_LON = 54;
const DEFAULT_DIST = 2.45;

export function CameraController() {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const activeTweenRef = useRef<gsap.core.Tween | null>(null);

  const cameraTarget = useAppStore((s) => s.cameraTarget);
  const resetCameraSignal = useAppStore((s) => s.resetCameraSignal);
  const idleRotation = useAppStore((s) => s.idleRotation);

  const flyToPosition = useCallback(
    (lat: number, lon: number, distance: number) => {
      const dest = latLonToVector3(lat, lon, distance);
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      activeTweenRef.current?.kill();

      if (prefersReduced) {
        camera.position.copy(dest);
        camera.lookAt(0, 0, 0);
        controlsRef.current?.update();
        return;
      }

      const startVec = camera.position.clone();
      const startDist = startVec.length();
      const startDir = startVec.clone().normalize();
      const endDir = dest.clone().normalize();

      const state = { t: 0 };
      activeTweenRef.current = gsap.to(state, {
        t: 1,
        duration: 1.05,
        ease: 'power3.inOut',
        onUpdate: () => {
          const dir = new THREE.Vector3().copy(startDir).lerp(endDir, state.t).normalize();
          const dist = THREE.MathUtils.lerp(startDist, distance, state.t);
          camera.position.copy(dir.multiplyScalar(dist));
          camera.lookAt(0, 0, 0);
          controlsRef.current?.update();
        },
      });
    },
    [camera]
  );

  useEffect(() => {
    const initPos = latLonToVector3(DEFAULT_LAT, DEFAULT_LON, DEFAULT_DIST);
    camera.position.copy(initPos);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  useEffect(() => {
    if (!cameraTarget) return;
    flyToPosition(cameraTarget.lat, cameraTarget.lon, cameraTarget.distance ?? 2.0);
  }, [cameraTarget, flyToPosition]);

  useEffect(() => {
    if (resetCameraSignal === 0) return;
    flyToPosition(DEFAULT_LAT, DEFAULT_LON, DEFAULT_DIST);
  }, [resetCameraSignal, flyToPosition]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.55}
      zoomSpeed={0.75}
      autoRotate={idleRotation}
      autoRotateSpeed={0.45}
      minDistance={1.26}
      maxDistance={4.2}
      onStart={() => {
        // Respect user interaction immediately
        activeTweenRef.current?.kill();
      }}
    />
  );
}
