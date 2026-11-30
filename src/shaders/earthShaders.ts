// ============================================================
// earthShaders.ts — Custom GLSL Shaders for Atmospheric Rim & Day/Night
// ============================================================

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // BackSide sphere: invert normal dot viewDir for clean limb glow
    float rim = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
    float alpha = clamp(rim * uIntensity, 0.0, 0.75);
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export const earthVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const earthFragmentShader = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uSpecMap;
  uniform vec3 uSunDir;
  uniform float uUseDayNight;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 baseColor = texture2D(uDayMap, vUv).rgb;
    float specMask = texture2D(uSpecMap, vUv).r;

    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(vViewDir);

    float ndotl = dot(N, L);
    float dayFactor = mix(1.0, smoothstep(-0.22, 0.28, ndotl), uUseDayNight);

    // Night hemisphere retains readable dark-blue tactical contrast
    vec3 nightTint = baseColor * vec3(0.42, 0.52, 0.68);
    vec3 litColor = mix(nightTint, baseColor * 1.18, dayFactor);

    // Subtle ocean specular highlight
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 36.0) * specMask * 0.35 * dayFactor;

    // Subtle Fresnel limb scatter
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.0);
    vec3 limb = vec3(0.22, 0.74, 0.97) * fresnel * 0.22;

    gl_FragColor = vec4(litColor + spec + limb, 1.0);
  }
`;
