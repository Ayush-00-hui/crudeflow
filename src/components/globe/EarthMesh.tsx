// ============================================================
// EarthMesh — 3D Earth Sphere, Country Borders & Cloud Layer
// ============================================================

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { buildEarthTextures, buildCountryBordersGeometry } from '../../utils/earthTextures';
import { earthVertexShader, earthFragmentShader } from '../../shaders/earthShaders';
import { GLOBE_RADIUS } from '../../utils/geo3d';
import { useAppStore } from '../../stores/useAppStore';

export function EarthMesh() {
  const graphicsPreset = useAppStore((s) => s.graphicsPreset);
  const showBorders = useAppStore((s) => s.layers.borders);
  const showClouds = useAppStore((s) => s.layers.clouds);
  const useDayNight = useAppStore((s) => s.layers.dayNight);

  const cloudRef = useRef<THREE.Mesh>(null);

  const segments = graphicsPreset === 'low' ? 48 : graphicsPreset === 'medium' ? 64 : 84;

  const { dayTexture, specularTexture, cloudTexture } = useMemo(
    () => buildEarthTextures(graphicsPreset),
    [graphicsPreset]
  );

  const bordersGeometry = useMemo(() => buildCountryBordersGeometry(), []);

  const earthMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uDayMap: { value: dayTexture },
          uSpecMap: { value: specularTexture },
          uSunDir: { value: new THREE.Vector3(1.2, 0.45, 0.85).normalize() },
          uUseDayNight: { value: useDayNight ? 1.0 : 0.0 },
        },
        vertexShader: earthVertexShader,
        fragmentShader: earthFragmentShader,
      }),
    [dayTexture, specularTexture]
  );

  useEffect(() => {
    earthMaterial.uniforms.uUseDayNight.value = useDayNight ? 1.0 : 0.0;
  }, [useDayNight, earthMaterial]);

  // Dispose GPU resources on unmount or texture rebuild
  useEffect(() => {
    return () => {
      dayTexture.dispose();
      specularTexture.dispose();
      cloudTexture.dispose();
      earthMaterial.dispose();
    };
  }, [dayTexture, specularTexture, cloudTexture, earthMaterial]);

  useEffect(() => {
    return () => {
      bordersGeometry.dispose();
    };
  }, [bordersGeometry]);

  useFrame((_, delta) => {
    if (cloudRef.current && showClouds) {
      cloudRef.current.rotation.y += delta * 0.008;
    }
  });

  return (
    <group>
      {/* Core Earth Sphere */}
      <mesh material={earthMaterial}>
        <sphereGeometry args={[GLOBE_RADIUS, segments, segments]} />
      </mesh>

      {/* Natural Earth Country Boundaries */}
      {showBorders && (
        <lineSegments geometry={bordersGeometry}>
          <lineBasicMaterial color="#38BDF8" transparent opacity={0.22} />
        </lineSegments>
      )}

      {/* Subtle Cloud Layer */}
      {showClouds && (
        <mesh ref={cloudRef}>
          <sphereGeometry args={[GLOBE_RADIUS * 1.012, 48, 48]} />
          <meshBasicMaterial
            map={cloudTexture}
            transparent
            opacity={0.55}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
