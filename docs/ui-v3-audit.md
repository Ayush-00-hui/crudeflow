# CrudeFlow 2.0 → 3.0 Repository Audit

**Branch:** `feat/crudeflow-v3-ocean-command`  
**Baseline Commit:** `87d4c42`  
**Node / npm:** `v24.18.1` / `11.16.0`

## 1. Current Frontend Architecture
- **Stack:** React 19.3.1, TypeScript 7.0.2, Vite 8.3.8, Tailwind CSS 4.3.5 (`@tailwindcss/vite`).
- **3D & Graphics:** `three@0.187.0`, `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9`, `gsap@3.15.1`, `motion@14.14.0`.
- **Charts & Geo:** `echarts@6.1.0`, `recharts@3.10.1`, `world-atlas@2.0.2`, `topojson-client@3.1.0`.
- **State & Networking:** `zustand@5.1.0`, `axios@1.21.1`, custom singleton `useWebSocket` + `useLiveTelemetry` with mock fallback.

## 2. Existing Graphical & 3D Capabilities
- Procedural Natural Earth equirectangular canvas texture (`earthTextures.ts`) with bathymetric ocean gradient, land polygons, and 3D `LineSegments` country borders.
- Custom GLSL Fresnel atmosphere shell (`Atmosphere.tsx`) and day/night terminator + ocean specular shader (`EarthMesh.tsx`).
- GPU-instanced low-poly tanker fleet (`VesselLayer.tsx`) using `THREE.InstancedMesh`.
- Spherical shipping corridors with animated particle flow (`MaritimeRoutes.tsx`) and pulsing chokepoint beacons (`ChokepointLayer.tsx`).
- Lazy-loaded `VesselInspectionModal.tsx` with procedural tanker geometry.

## 3. Existing API Integrations
- FastAPI backend at `:8000` (`/api/v1/telemetry/snapshot`, `/api/v1/vessels`, `/api/v1/chokepoints`, `/api/v1/alerts`, `/api/v1/refinery`, `/api/v1/scenarios/*`, `/api/v1/ml/*`) + WebSocket `/ws` (`COMMODITY_TICK`, `VESSEL_POSITIONS`, `RISK_SCORE_UPDATE`, `CHOKEPOINT_UPDATE`, `ALERT_NEW`, `HEARTBEAT`).

## 4. UI, UX & Architectural Gaps Identified
1. **Unlayered / Mixed Design Tokens:** Typography relies on external Google Fonts CDN; lacks locally hosted `@fontsource-variable` fonts and a unified **Ocean Intelligence** design system (`#03070D` → `#38C8EC` / `#D4AB62`).
2. **Workspace Separation:** Navigation items (`markets`, `risk`, `chokepoints`, `fleet`) currently only toggle the bottom dock rather than rendering dedicated, full-featured analytical workspaces (`Workspaces` for Global Overview, Fleet, Chokepoints, Markets, Global Risk, Supply Chain, Crisis Simulation, Intelligence Centre, Settings).
3. **Resizable Layout & Command Palette:** No `react-resizable-panels` workspace resizing, no `cmdk` (`Ctrl+K` / `Cmd+K`) global command palette, and no `sonner` grouped alert notifications.
4. **Data Integrity & Live Chokepoints:** `App.tsx` passes `MOCK_CHOKEPOINTS` directly instead of subscribing to live `/api/v1/chokepoints` & `CHOKEPOINT_UPDATE` WebSocket events; `useLiveTelemetry` also overrides `globalRiskScore` locally in live mode on scenario change rather than preferring backend-authoritative values.
5. **Typography & Contrast:** Widespread `8px`–`10px` labels reduce readability on 1366×768 and 1440×900 displays.
6. **3D Digital Twin & Postprocessing:** `VesselInspectionModal` lacks a procedural wave-displaced ocean shader, camera preset buttons (Bow/Stern/Side/Top), and wireframe toggle; main globe lacks selective postprocessing (`@react-three/postprocessing`) for high-quality preset.
7. **Testing & Accessibility:** Zero automated Vitest unit tests, zero Playwright E2E/visual tests, and no `axe-core` accessibility verification.

## 5. Improvement Priorities
1. **P0:** Install compatible v3 dependencies (Radix UI primitives, `react-resizable-panels`, `cmdk`, `sonner`, `@tanstack/react-table`, `@fontsource-variable/*`, `@turf/turf`, `@react-three/postprocessing`, `vitest`, `@playwright/test`, `@axe-core/playwright`).
2. **P0:** Establish **Ocean Intelligence** design system, custom CrudeFlow SVG branding, local fonts, and real initialization screen.
3. **P1:** Build resizable workspace shell, `Ctrl+K` Command Palette, and all 9 dedicated workspaces + live chokepoint telemetry wiring.
4. **P1:** Upgrade 3D Earth (selective postprocessing, saved camera presets, idle rotation) and Vessel Digital Twin (procedural ocean shader, camera presets, wireframe mode).
5. **P2:** Add Vitest unit tests + Playwright E2E & responsive screenshot suite across desktop, laptop, tablet, and mobile viewports.
