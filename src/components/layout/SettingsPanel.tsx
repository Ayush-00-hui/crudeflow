// ============================================================
// SettingsPanel — Graphics Preset, View Mode & Layer Controls
// ============================================================

import { X, Monitor, Layers, Cpu } from 'lucide-react';
import { useAppStore, type GraphicsPreset, type GlobeLayers } from '../../stores/useAppStore';

const LAYER_LABELS: { key: keyof GlobeLayers; label: string }[] = [
  { key: 'routes', label: 'Maritime Shipping Corridors' },
  { key: 'vessels', label: 'Real-Time Tanker Fleet' },
  { key: 'chokepoints', label: 'Chokepoint Markers & Rings' },
  { key: 'borders', label: 'Country Boundaries (Natural Earth)' },
  { key: 'riskOverlay', label: 'Geopolitical Risk Overlay' },
  { key: 'heatmap', label: 'Chokepoint Congestion Heatmap' },
  { key: 'clouds', label: 'Atmospheric Cloud Layer' },
  { key: 'dayNight', label: 'Solar Day / Night Terminator' },
];

export function SettingsPanel() {
  const activeSection = useAppStore((s) => s.activeSection);
  const setActiveSection = useAppStore((s) => s.setActiveSection);
  const viewMode = useAppStore((s) => s.viewMode);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const graphicsPreset = useAppStore((s) => s.graphicsPreset);
  const setGraphicsPreset = useAppStore((s) => s.setGraphicsPreset);
  const layers = useAppStore((s) => s.layers);
  const toggleLayer = useAppStore((s) => s.toggleLayer);

  if (activeSection !== 'settings') return null;

  return (
    <div
      role="dialog"
      aria-label="System Settings"
      className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-md bg-[#0B1220] border border-[#203247] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#203247] bg-[#101B2D]">
          <div className="flex items-center gap-2">
            <Cpu size={14} className="text-[#38BDF8]" />
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#E2E8F0]">
              System &amp; Graphics Settings
            </h2>
          </div>
          <button
            onClick={() => setActiveSection('overview')}
            aria-label="Close settings"
            className="p-1 rounded text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#0B1220]"
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-4 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Render Mode */}
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] mb-2">
              <Monitor size={12} className="text-[#38BDF8]" />
              <span>Viewport Mode</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['3d', '2d'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setViewMode(m)}
                  className={`py-2 px-3 rounded text-xs font-mono border transition-colors ${
                    viewMode === m
                      ? 'bg-[#101B2D] border-[#38BDF8] text-[#38BDF8]'
                      : 'bg-[#050A12] border-[#203247] text-[#94A3B8] hover:text-[#E2E8F0]'
                  }`}
                >
                  {m === '3d' ? '3D Interactive Globe' : '2D Tactical Projection'}
                </button>
              ))}
            </div>
          </div>

          {/* Graphics Quality Preset */}
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] mb-2">
              3D Graphics Preset (DPR &amp; Geometry Detail)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as GraphicsPreset[]).map((preset) => (
                <button
                  key={preset}
                  onClick={() => setGraphicsPreset(preset)}
                  className={`py-2 px-3 rounded text-xs font-mono uppercase border transition-colors ${
                    graphicsPreset === preset
                      ? 'bg-[#101B2D] border-[#14B8A6] text-[#14B8A6]'
                      : 'bg-[#050A12] border-[#203247] text-[#94A3B8] hover:text-[#E2E8F0]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Globe Layers */}
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#94A3B8] mb-2">
              <Layers size={12} className="text-[#38BDF8]" />
              <span>Geospatial Layers</span>
            </div>
            <div className="divide-y divide-[#203247] border border-[#203247] rounded bg-[#050A12]">
              {LAYER_LABELS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-[#101B2D]/40"
                >
                  <span className="text-xs text-[#E2E8F0]">{label}</span>
                  <input
                    type="checkbox"
                    checked={layers[key]}
                    onChange={() => toggleLayer(key)}
                    className="accent-[#38BDF8] w-3.5 h-3.5"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
