// ============================================================
// oceanShader.ts — Procedural Ocean Wave & Fresnel Shader
// ============================================================

export const oceanVertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float w1 = sin(pos.x * 1.4 + uTime * 1.1) * cos(pos.y * 1.1 + uTime * 0.8) * 0.045;
    float w2 = sin(pos.x * 3.1 - uTime * 1.7 + pos.y * 2.2) * 0.018;
    float elev = w1 + w2;
    pos.z += elev;
    vElevation = elev;

    // Approximate wave normal
    float dx = cos(pos.x * 1.4 + uTime * 1.1) * 1.4 * 0.045;
    float dy = -sin(pos.y * 1.1 + uTime * 0.8) * 1.1 * 0.045;
    vNormal = normalize(vec3(-dx, 1.0, -dy));

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const oceanFragmentShader = /* glsl */ `
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uSkyColor;

  varying float vElevation;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  void main() {
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(vNormal);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.5);
    float crest = smoothstep(0.025, 0.06, vElevation);

    vec3 water = mix(uDeepColor, uShallowColor, crest * 0.6 + 0.2);
    vec3 finalCol = mix(water, uSkyColor, fresnel * 0.45);
    // Subtle foam on wave peaks
    finalCol += vec3(0.75, 0.88, 0.95) * crest * 0.14;

    // Distance fade into horizon
    float dist = length(vWorldPos.xz);
    float fade = 1.0 - smoothstep(10.0, 22.0, dist);
    gl_FragColor = vec4(finalCol, fade * 0.95);
  }
`;
