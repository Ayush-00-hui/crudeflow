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

export function GlobeControls() {
  const viewMode = useAppStore((s) => s.viewMode);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const layers = useAppStore((s) => s.layers);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const resetCamera = useAppStore((s) => s.resetCamera);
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
      <div className="flex items-center rounded bg-[#0B1220]/90 border border-[#203247] p-0.5 backdrop-blur-md">
        <button
          onClick={() => setViewMode('3d')}
          className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono font-semibold transition-colors ${
            viewMode === '3d'
              ? 'bg-[#101B2D] text-[#38BDF8] border border-[#38BDF8]/40'
              : 'text-[#94A3B8] hover:text-[#E2E8F0]'
          }`}
        >
          <Globe2 size={11} />
          <span>3D</span>
        </button>
        <button
          onClick={() => setViewMode('2d')}
          className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono font-semibold transition-colors ${
            viewMode === '2d'
              ? 'bg-[#101B2D] text-[#38BDF8] border border-[#38BDF8]/40'
              : 'text-[#94A3B8] hover:text-[#E2E8F0]'
          }`}
        >
          <MapIcon size={11} />
          <span>2D</span>
        </button>
      </div>

      {/* Layer Toggles (3D Mode) */}
      {viewMode === '3d' && (
        <div className="hidden md:flex items-center gap-0.5 rounded bg-[#0B1220]/90 border border-[#203247] p-0.5 backdrop-blur-md">
          {QUICK_LAYERS.map(({ key, label, icon: Icon }) => {
            const active = layers[key];
            return (
              <button
                key={key}
                onClick={() => toggleLayer(key)}
                title={`Toggle ${label}`}
                className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono transition-colors ${
                  active
                    ? 'bg-[#101B2D] text-[#E2E8F0] border border-[#203247]'
                    : 'text-[#64748B] hover:text-[#94A3B8] border border-transparent'
                }`}
              >
                <Icon size={11} />
                <span className="hidden xl:inline">{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Camera Reset & Fullscreen */}
      <div className="flex items-center gap-1 rounded bg-[#0B1220]/90 border border-[#203247] p-0.5 backdrop-blur-md">
        {viewMode === '3d' && (
          <button
            onClick={resetCamera}
            title="Reset Globe Camera"
            aria-label="Reset camera"
            className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#101B2D] transition-colors"
          >
            <RotateCcw size={11} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}
        <button
          onClick={handleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Globe'}
          aria-label="Toggle fullscreen"
          className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#101B2D] transition-colors"
        >
          {isFullscreen ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
        </button>
      </div>
    </div>
  );
}
