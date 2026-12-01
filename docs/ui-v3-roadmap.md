# CrudeFlow 3.0 — Project Ocean Command Roadmap

## Phase 0 — Audit & Baseline (Complete)
- Repository audit, branch `feat/crudeflow-v3-ocean-command`, baseline build (`tsc -b && vite build`) & `oxlint` check.

## Phase 1 — Visual Foundation & Branding
- Local `@fontsource-variable/inter`, `space-grotesk`, `jetbrains-mono` font bundling.
- Ocean Intelligence CSS variables & Tailwind v4 theme tokens (`#03070D` Deep Ocean, `#0C1521` Surface, `#38C8EC` Ocean Cyan, `#D4AB62` Metallic Gold).
- Custom SVG branding (`public/brand/crudeflow-logo.svg`, `crudeflow-icon.svg`, `crudeflow-wordmark.svg`, `public/favicon.svg`).
- Reusable Radix-backed UI primitives (`Button`, `StatusBadge`, `MetricTile`, `SearchInput`, `EmptyState`, `Skeleton`, `DataSourceBadge`).

## Phase 2 — Application Shell & Command Palette
- `react-resizable-panels` shell with collapsible Left Navigation, Central Geospatial Engine, Right Intelligence Panel, and Resizable Bottom Analytics Dock.
- `cmdk` Global Command Palette (`Ctrl+K` / `Cmd+K`) with navigation, entity focus, layer toggles, and graphics presets.
- `sonner` notification system (grouped critical alerts, mute toggle) and Presentation Mode.

## Phase 3 — Earth Graphics & Postprocessing
- Selective Bloom & ToneMapping via `@react-three/postprocessing` (High preset only, disabled on Low/Medium).
- Saved camera presets (Global, Hormuz, Red Sea, Malacca, Europe), optional idle rotation, and GSAP fly-to with immediate user interrupt.
- Enhanced 2D fallback map synchronized with 3D selection and layers.

## Phase 4 — Maritime Visualization & Live Telemetry Integrity
- Wire `CHOKEPOINT_UPDATE` WebSocket & `/api/v1/chokepoints` into `useLiveTelemetry` (retaining `MOCK_CHOKEPOINTS` as explicit offline fallback).
- Clear data-source badges (`Backend Streaming (Simulated)` vs `Offline Demonstration`).
- Turf.js spatial distance & route corridor metrics.

## Phase 5 — Dedicated Intelligence Workspaces
1. Global Overview (3D Globe + live intelligence)
2. Fleet Intelligence (TanStack Table + sorting, filtering, CSV export, anomaly breakdown)
3. Chokepoint Intelligence (5-strait comparison table, small-multiple forecast charts)
4. Energy Markets (ECharts price history, unit-accurate displays, scenario comparison)
5. Global Risk (5-pillar breakdown, top drivers, historical trend)
6. Supply Chain Intelligence (ECharts Sankey + `/api/v1/refinery` data)
7. Crisis Simulation (6 scenarios, baseline-vs-shock comparison, camera focus)
8. Intelligence Centre (chronological timeline, read/unread, search, briefs)
9. Settings (graphics presets, layer density, connection diagnostics)

## Phase 6 — Cinematic Vessel Digital Twin
- Procedural GLSL ocean wave & Fresnel shader in `VesselInspectionModal`.
- Camera presets (Bow, Stern, Side, Top, Reset), wireframe toggle, and resource disposal.

## Phase 7 & 8 — Optimization, Testing & Validation
- Vitest unit tests (`geo3d`, `formatters`, `useAppStore`).
- Playwright E2E, `axe-core` accessibility audit, and multi-viewport screenshots in `docs/screenshots/v3/`.
