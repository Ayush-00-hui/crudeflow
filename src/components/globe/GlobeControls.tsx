// ============================================================
// GlobeControls.tsx — Floating Tactical Viewport Controls
// ============================================================

import {
  Globe2,
  Map as MapIcon,
  RotateCcw,
  Maximize2,
  Minimize2,
  Route,
  Ship,
  Anchor,
  ShieldAlert,
  Flame,
  SunMoon,
  Compass,
  RefreshCw,
} from 'lucide-react';
import { useAppStore, type GlobeLayers } from '../../stores/useAppStore';

const QUICK_LAYERS: {
  key: keyof GlobeLayers;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
}[] = [
  { key: 'routes', label: 'Routes', icon: Route },
  { key: 'vessels', label: 'Vessels', icon: Ship },
  { key: 'chokepoints', label: 'Chokepoints', icon: Anchor },
  { key: 'borders', label: 'Borders', icon: MapIcon },
  { key: 'riskOverlay', label: 'Risk', icon: ShieldAlert },
  { key: 'heatmap', label: 'Heatmap', icon: Flame },
  { key: 'dayNight', label: 'Day/Night', icon: SunMoon },
];

const CAMERA_PRESETS = [
  { label: 'Global', lat: 22, lon: 54, dist: 2.45 },
  { label: 'Hormuz', lat: 26.5, lon: 56.3, dist: 1.65 },
  { label: 'Red Sea', lat: 15.0, lon: 41.0, dist: 1.75 },
  { label: 'Malacca', lat: 2.5, lon: 103.8, dist: 1.75 },
  { label: 'Europe', lat: 46.0, lon: 12.0, dist: 1.95 },
];

export function GlobeControls() {
  const viewMode = useAppStore((s) => s.viewMode);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const layers = useAppStore((s) => s.layers);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const resetCamera = useAppStore((s) => s.resetCamera);
  const flyTo = useAppStore((s) => s.flyTo);
  const idleRotation = useAppStore((s) => s.idleRotation);
  const setIdleRotation = useAppStore((s) => s.setIdleRotation);
  const isFullscreen = useAppStore((s) => s.isFullscreen);
  const setIsFullscreen = useAppStore((s) => s.setIsFullscreen);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5 max-w-[calc(100%-24px)]">
      {/* 3D / 2D Mode Toggle */}
      <div className="flex items-center rounded bg-[#070D15]/90 border border-[#223548] p-0.5 backdrop-blur-md">
        <button
          onClick={() => setViewMode('3d')}
          className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono font-semibold transition-colors ${
            viewMode === '3d'
              ? 'bg-[#111E2C] text-[#38C8EC] border border-[#38C8EC]/40'
              : 'text-[#A0B0C3] hover:text-[#F0F4F8]'
          }`}
        >
          <Globe2 size={12} />
          <span>3D</span>
        </button>
        <button
          onClick={() => setViewMode('2d')}
          className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono font-semibold transition-colors ${
            viewMode === '2d'
              ? 'bg-[#111E2C] text-[#38C8EC] border border-[#38C8EC]/40'
              : 'text-[#A0B0C3] hover:text-[#F0F4F8]'
          }`}
        >
          <MapIcon size={12} />
          <span>2D</span>
        </button>
      </div>

      {/* Camera Region Presets */}
      {viewMode === '3d' && (
        <div className="hidden lg:flex items-center gap-0.5 rounded bg-[#070D15]/90 border border-[#223548] p-0.5 backdrop-blur-md">
          <Compass size={12} className="text-[#38C8EC] mx-1.5" />
          {CAMERA_PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => flyTo(p.lat, p.lon, p.dist)}
              className="px-2 py-1 rounded text-[10px] font-mono text-[#A0B0C3] hover:text-[#F0F4F8] hover:bg-[#111E2C] transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Layer Toggles */}
      {viewMode === '3d' && (
        <div className="hidden md:flex items-center gap-0.5 rounded bg-[#070D15]/90 border border-[#223548] p-0.5 backdrop-blur-md">
          {QUICK_LAYERS.map(({ key, label, icon: Icon }) => {
            const active = layers[key];
            return (
              <button
                key={key}
                onClick={() => toggleLayer(key)}
                title={`Toggle ${label}`}
                className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono transition-colors ${
                  active
                    ? 'bg-[#111E2C] text-[#F0F4F8] border border-[#223548]'
                    : 'text-[#718096] hover:text-[#A0B0C3] border border-transparent'
                }`}
              >
                <Icon size={11} />
                <span className="hidden 2xl:inline">{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Reset, Idle Orbit, Fullscreen */}
      <div className="flex items-center gap-0.5 rounded bg-[#070D15]/90 border border-[#223548] p-0.5 backdrop-blur-md">
        {viewMode === '3d' && (
          <>
            <button
              onClick={() => setIdleRotation(!idleRotation)}
              title="Toggle Idle Globe Rotation"
              aria-label="Toggle idle rotation"
              className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono transition-colors ${
                idleRotation
                  ? 'bg-[#111E2C] text-[#38C8EC]'
                  : 'text-[#A0B0C3] hover:text-[#F0F4F8]'
              }`}
            >
              <RefreshCw size={11} />
            </button>
            <button
              onClick={resetCamera}
              title="Reset Globe Camera"
              aria-label="Reset camera"
              className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono text-[#A0B0C3] hover:text-[#F0F4F8] hover:bg-[#111E2C] transition-colors"
            >
              <RotateCcw size={11} />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </>
        )}
        <button
          onClick={handleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Globe'}
          aria-label="Toggle fullscreen"
          className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono text-[#A0B0C3] hover:text-[#F0F4F8] hover:bg-[#111E2C] transition-colors"
        >
          {isFullscreen ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
        </button>
      </div>
    </div>
  );
}
