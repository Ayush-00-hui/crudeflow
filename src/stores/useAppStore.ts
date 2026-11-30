// ============================================================
// useAppStore — Centralized UI & 3D Globe State (Zustand)
// ============================================================

import { create } from 'zustand';
import type { RiskLevel, VesselType } from '../types';

export type NavSection =
  | 'overview'
  | 'fleet'
  | 'chokepoints'
  | 'markets'
  | 'risk'
  | 'simulator'
  | 'intel'
  | 'settings';

export type BottomDockTab = 'markets' | 'forecasts' | 'risk' | 'fleet' | 'supply';
export type ViewMode = '3d' | '2d';
export type GraphicsPreset = 'low' | 'medium' | 'high';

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

interface AppState {
  activeSection: NavSection;
  sidebarCollapsed: boolean;
  rightPanelOpen: boolean;
  bottomDockOpen: boolean;
  bottomDockTab: BottomDockTab;
  viewMode: ViewMode;
  graphicsPreset: GraphicsPreset;
  layers: GlobeLayers;
  cameraTarget: CameraTarget | null;
  resetCameraSignal: number;
  isFullscreen: boolean;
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
  toggleLayer: (layer: keyof GlobeLayers) => void;
  setLayer: (layer: keyof GlobeLayers, value: boolean) => void;
  flyTo: (lat: number, lon: number, distance?: number) => void;
  resetCamera: () => void;
  setIsFullscreen: (fs: boolean) => void;
  openVesselInspection: (imo: string | null) => void;
  setSelectedRouteId: (routeId: string | null) => void;
  setVesselFilter: (patch: Partial<VesselFilter>) => void;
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
  layers: {
    routes: true,
    vessels: true,
    chokepoints: true,
    borders: true,
    riskOverlay: true,
    heatmap: false,
    clouds: true,
    dayNight: true,
  },
  cameraTarget: null,
  resetCameraSignal: 0,
  isFullscreen: false,
  inspectionVesselImo: null,
  selectedRouteId: null,
  vesselFilter: {
    search: '',
    riskLevel: 'all',
    type: 'all',
  },

  setActiveSection: (section) =>
    set((state) => {
      // Automatically surface relevant dock/panel when navigating
      if (section === 'markets') {
        return { activeSection: section, bottomDockOpen: true, bottomDockTab: 'markets' };
      }
      if (section === 'risk') {
        return { activeSection: section, bottomDockOpen: true, bottomDockTab: 'risk' };
      }
      if (section === 'chokepoints') {
        return { activeSection: section, bottomDockOpen: true, bottomDockTab: 'forecasts' };
      }
      if (section === 'fleet') {
        return { activeSection: section, bottomDockOpen: true, bottomDockTab: 'fleet' };
      }
      if (section === 'simulator' || section === 'intel') {
        return { activeSection: section, rightPanelOpen: true };
      }
      return { activeSection: section, rightPanelOpen: state.rightPanelOpen };
    }),

  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
  toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),

  setBottomDockOpen: (open) => set({ bottomDockOpen: open }),
  toggleBottomDock: () => set((s) => ({ bottomDockOpen: !s.bottomDockOpen })),
  setBottomDockTab: (tab) => set({ bottomDockTab: tab, bottomDockOpen: true }),

  setViewMode: (mode) => set({ viewMode: mode }),
  setGraphicsPreset: (preset) => set({ graphicsPreset: preset }),

  toggleLayer: (layer) =>
    set((s) => ({
      layers: { ...s.layers, [layer]: !s.layers[layer] },
    })),

  setLayer: (layer, value) =>
    set((s) => ({
      layers: { ...s.layers, [layer]: value },
    })),

  flyTo: (lat, lon, distance = 2.15) =>
    set({
      cameraTarget: { lat, lon, distance, timestamp: Date.now() },
    }),

  resetCamera: () =>
    set((s) => ({
      cameraTarget: null,
      resetCameraSignal: s.resetCameraSignal + 1,
    })),

  setIsFullscreen: (fs) => set({ isFullscreen: fs }),
  openVesselInspection: (imo) => set({ inspectionVesselImo: imo }),
  setSelectedRouteId: (routeId) => set({ selectedRouteId: routeId }),
  setVesselFilter: (patch) =>
    set((s) => ({ vesselFilter: { ...s.vesselFilter, ...patch } })),
}));
