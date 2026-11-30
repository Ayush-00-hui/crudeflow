// ============================================================
// useAppStore — CRUDEFLOW 3.0 Ocean Command State (Zustand)
// ============================================================

import { create } from 'zustand';
import type { RiskLevel, VesselType } from '../types';

export type NavSection =
  | 'overview'
  | 'fleet'
  | 'chokepoints'
  | 'markets'
  | 'risk'
  | 'supply'
  | 'simulator'
  | 'intel'
  | 'settings';

export type BottomDockTab = 'markets' | 'forecasts' | 'risk' | 'fleet' | 'supply';
export type ViewMode = '3d' | '2d';
export type GraphicsPreset = 'low' | 'medium' | 'high';
export type DensityMode = 'comfortable' | 'compact';

export interface GlobeLayers {
  routes: boolean;
  vessels: boolean;
  chokepoints: boolean;
  borders: boolean;
  riskOverlay: boolean;
  heatmap: boolean;
  clouds: boolean;
  dayNight: boolean;
}

export interface CameraTarget {
  lat: number;
  lon: number;
  distance?: number;
  timestamp: number;
}

export interface VesselFilter {
  search: string;
  riskLevel: 'all' | RiskLevel;
  type: 'all' | VesselType;
}

const DEFAULT_LAYERS: GlobeLayers = {
  routes: true,
  vessels: true,
  chokepoints: true,
  borders: true,
  riskOverlay: true,
  heatmap: false,
  clouds: true,
  dayNight: true,
};

interface AppState {
  activeSection: NavSection;
  sidebarCollapsed: boolean;
  rightPanelOpen: boolean;
  bottomDockOpen: boolean;
  bottomDockTab: BottomDockTab;
  viewMode: ViewMode;
  graphicsPreset: GraphicsPreset;
  density: DensityMode;
  layers: GlobeLayers;
  cameraTarget: CameraTarget | null;
  resetCameraSignal: number;
  idleRotation: boolean;
  isFullscreen: boolean;
  presentationMode: boolean;
  commandPaletteOpen: boolean;
  muteNonCriticalAlerts: boolean;
  inspectionVesselImo: string | null;
  selectedRouteId: string | null;
  vesselFilter: VesselFilter;

  setActiveSection: (section: NavSection) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  setRightPanelOpen: (open: boolean) => void;
  toggleRightPanel: () => void;
  setBottomDockOpen: (open: boolean) => void;
  toggleBottomDock: () => void;
  setBottomDockTab: (tab: BottomDockTab) => void;
  setViewMode: (mode: ViewMode) => void;
  setGraphicsPreset: (preset: GraphicsPreset) => void;
  setDensity: (density: DensityMode) => void;
  toggleLayer: (layer: keyof GlobeLayers) => void;
  setLayer: (layer: keyof GlobeLayers, value: boolean) => void;
  setIdleRotation: (idle: boolean) => void;
  flyTo: (lat: number, lon: number, distance?: number) => void;
  resetCamera: () => void;
  setIsFullscreen: (fs: boolean) => void;
  setPresentationMode: (pm: boolean) => void;
  togglePresentationMode: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setMuteNonCriticalAlerts: (mute: boolean) => void;
  openVesselInspection: (imo: string | null) => void;
  setSelectedRouteId: (routeId: string | null) => void;
  setVesselFilter: (patch: Partial<VesselFilter>) => void;
  restoreDefaults: () => void;
}

const isSmallViewport =
  typeof window !== 'undefined' ? window.innerWidth < 768 : false;

export const useAppStore = create<AppState>((set) => ({
  activeSection: 'overview',
  sidebarCollapsed: isSmallViewport,
  rightPanelOpen: !isSmallViewport,
  bottomDockOpen: false,
  bottomDockTab: 'markets',
  viewMode: isSmallViewport ? '2d' : '3d',
  graphicsPreset: 'high',
  density: 'comfortable',
  layers: { ...DEFAULT_LAYERS },
  cameraTarget: null,
  resetCameraSignal: 0,
  idleRotation: false,
  isFullscreen: false,
  presentationMode: false,
  commandPaletteOpen: false,
  muteNonCriticalAlerts: false,
  inspectionVesselImo: null,
  selectedRouteId: null,
  vesselFilter: {
    search: '',
    riskLevel: 'all',
    type: 'all',
  },

  setActiveSection: (section) => set({ activeSection: section }),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
  toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),
  setBottomDockOpen: (open) => set({ bottomDockOpen: open }),
  toggleBottomDock: () => set((s) => ({ bottomDockOpen: !s.bottomDockOpen })),
  setBottomDockTab: (tab) => set({ bottomDockTab: tab, bottomDockOpen: true }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setGraphicsPreset: (preset) => set({ graphicsPreset: preset }),
  setDensity: (density) => set({ density }),
  toggleLayer: (layer) =>
    set((s) => ({ layers: { ...s.layers, [layer]: !s.layers[layer] } })),
  setLayer: (layer, value) =>
    set((s) => ({ layers: { ...s.layers, [layer]: value } })),
  setIdleRotation: (idleRotation) => set({ idleRotation }),
  flyTo: (lat, lon, distance = 2.05) =>
    set({ cameraTarget: { lat, lon, distance, timestamp: Date.now() } }),
  resetCamera: () =>
    set((s) => ({ cameraTarget: null, resetCameraSignal: s.resetCameraSignal + 1 })),
  setIsFullscreen: (isFullscreen) => set({ isFullscreen }),
  setPresentationMode: (presentationMode) => set({ presentationMode }),
  togglePresentationMode: () =>
    set((s) => ({ presentationMode: !s.presentationMode })),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setMuteNonCriticalAlerts: (muteNonCriticalAlerts) => set({ muteNonCriticalAlerts }),
  openVesselInspection: (imo) => set({ inspectionVesselImo: imo }),
  setSelectedRouteId: (routeId) => set({ selectedRouteId: routeId }),
  setVesselFilter: (patch) =>
    set((s) => ({ vesselFilter: { ...s.vesselFilter, ...patch } })),
  restoreDefaults: () =>
    set((s) => ({
      sidebarCollapsed: false,
      rightPanelOpen: true,
      bottomDockOpen: false,
      viewMode: '3d',
      graphicsPreset: 'high',
      density: 'comfortable',
      layers: { ...DEFAULT_LAYERS },
      idleRotation: false,
      presentationMode: false,
      resetCameraSignal: s.resetCameraSignal + 1,
    })),
}));
