# CrudeFlow 3.0 — Performance Engineering & Budget

## Rendering Architecture
- **GPU Instancing:** All tankers rendered in a single `THREE.InstancedMesh` draw call (`VesselLayer.tsx`).
- **Country Borders:** Single merged `THREE.LineSegments` geometry from Natural Earth `110m` TopoJSON.
- **Lazy Loading:** `VesselInspectionModal`, `SettingsPanel`, and heavy workspace views are code-split via `React.lazy`.
- **Zero 60 FPS React Re-renders:** Vessel interpolation and particle flow execute in `useFrame` mutating `InstancedMesh` and `BufferAttribute` directly.

## Graphics Presets
| Preset | DPR | Globe Segments | Texture Res | Postprocessing |
|---|---|---|---|---|
| `low` | `[1, 1]` | `48` | `1024×512` | Off |
| `medium` | `[1, 1.5]` | `64` | `1536×768` | Off |
| `high` | `[1, 2]` | `84` | `2048×1024` | Selective Bloom + ToneMapping |

## Resource Disposal
All procedural `CanvasTexture`, `BufferGeometry`, and `ShaderMaterial` instances are disposed in `useEffect` cleanup functions on unmount or preset change.
