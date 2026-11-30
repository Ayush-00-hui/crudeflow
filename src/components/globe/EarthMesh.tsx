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
  const dayNightRef = useRef(useDayNight);
  dayNightRef.current = useDayNight;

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
          uUseDayNight: { value: 1.0 },
        },
        vertexShader: earthVertexShader,
        fragmentShader: earthFragmentShader,
      }),
    [dayTexture, specularTexture]
  );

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
    earthMaterial.uniforms.uUseDayNight.value = dayNightRef.current ? 1.0 : 0.0;
    if (cloudRef.current && showClouds) {
      cloudRef.current.rotation.y += delta * 0.007;
    }
  });

  return (
    <group>
      <mesh material={earthMaterial}>
        <sphereGeometry args={[GLOBE_RADIUS, segments, segments]} />
      </mesh>

      {showBorders && (
        <lineSegments geometry={bordersGeometry}>
          <lineBasicMaterial color="#38C8EC" transparent opacity={0.24} />
        </lineSegments>
      )}

      {showClouds && (
        <mesh ref={cloudRef}>
          <sphereGeometry args={[GLOBE_RADIUS * 1.012, 48, 48]} />
          <meshBasicMaterial
            map={cloudTexture}
            transparent
            opacity={0.5}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
