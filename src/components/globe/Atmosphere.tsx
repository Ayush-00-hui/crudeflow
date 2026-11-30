// ============================================================
// Atmosphere — Custom GLSL Fresnel Atmospheric Scattering Shell
// ============================================================

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { atmosphereVertexShader, atmosphereFragmentShader } from '../../shaders/earthShaders';
import { GLOBE_RADIUS } from '../../utils/geo3d';

export function Atmosphere() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color('#38BDF8') },
          uIntensity: { value: 0.72 },
        },
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh material={material}>
      <sphereGeometry args={[GLOBE_RADIUS * 1.14, 48, 48]} />
    </mesh>
  );
}
