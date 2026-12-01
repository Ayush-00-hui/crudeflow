# Asset Licenses & Attribution

## Geospatial Datasets
- **World Atlas (`world-atlas@2.0.2`):** Derived from Natural Earth (`naturalearthdata.com`), Public Domain (CC0). Bundled locally in `node_modules/world-atlas/countries-110m.json`.

## Typography (Locally Bundled)
- **Inter Variable (`@fontsource-variable/inter`):** SIL Open Font License 1.1.
- **Space Grotesk Variable (`@fontsource-variable/space-grotesk`):** SIL Open Font License 1.1.
- **JetBrains Mono Variable (`@fontsource-variable/jetbrains-mono`):** SIL Open Font License 1.1.

## 3D Assets & Shaders
- **Earth Textures & Borders:** Procedurally generated at runtime from Natural Earth 110m vector polygons (`src/utils/earthTextures.ts`).
- **Tanker Hull & Digital Twin Geometry:** Procedurally constructed representative Three.js geometries (`src/components/globe/VesselLayer.tsx` and `src/components/fleet/VesselInspectionModal.tsx`), explicitly labeled as representative assets.
- **GLSL Shaders:** Original shaders authored for CrudeFlow (`src/shaders/earthShaders.ts`, `src/shaders/oceanShader.ts`).

## Brand Assets
- `public/brand/crudeflow-logo.svg`, `crudeflow-icon.svg`, `crudeflow-wordmark.svg`, `public/favicon.svg`: Original CrudeFlow SVG assets.
