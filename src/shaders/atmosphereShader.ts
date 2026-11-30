// ============================================================
// atmosphereShader.ts — Fresnel Atmospheric Limb Scattering GLSL
// ============================================================

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;

  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 viewDir = normalize(vViewPosition);
    // BackSide normal points inward, so dot(vNormal, viewDir) is negative near center
    // and approaches 0 at the limb.
    float rim = clamp(0.65 + dot(vNormal, viewDir), 0.0, 1.0);
    float intensity = pow(rim, 3.2) * uIntensity;
    gl_FragColor = vec4(uColor, intensity);
  }
`;
