// ============================================================
// CommandPalette.tsx — Global Ctrl+K / Cmd+K Command Palette
// Powered by cmdk
// ============================================================

import { useEffect } from 'react';
import { Command } from 'cmdk';
import {
  Search,
  Globe2,
  Ship,
  Anchor,
  TrendingUp,
  ShieldAlert,
  GitBranch,
  Zap,
  Radio,
  Settings,
  RotateCcw,
  Maximize2,
  Map as MapIcon,
  Monitor,
  Layers,
} from 'lucide-react';
import type { Chokepoint, Vessel } from '../../types';
import { useAppStore } from '../../stores/useAppStore';

interface CommandPaletteProps {
  vessels: Vessel[];
  chokepoints: Chokepoint[];
  onSelectVessel: (v: Vessel) => void;
  onSelectChokepoint: (cp: Chokepoint) => void;
}

export function CommandPalette({
  vessels,
  chokepoints,
  onSelectVessel,
  onSelectChokepoint,
}: CommandPaletteProps) {
  const open = useAppStore((s) => s.commandPaletteOpen);
  const setOpen = useAppStore((s) => s.setCommandPaletteOpen);
  const setActiveSection = useAppStore((s) => s.setActiveSection);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const toggleLayer = useAppStore((s) => s.toggleLayer);
  const resetCamera = useAppStore((s) => s.resetCamera);
  const flyTo = useAppStore((s) => s.flyTo);
  const togglePresentationMode = useAppStore((s) => s.togglePresentationMode);
  const setGraphicsPreset = useAppStore((s) => s.setGraphicsPreset);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  if (!open) return null;

  const run = (fn: () => void) => {
    fn();
    setOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-md bg-[#0C1521] border border-[#223548] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Global Command Palette" className="flex flex-col">
          <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-[#223548] bg-[#070D15]">
            <Search size={15} className="text-[#38C8EC] shrink-0" />
            <Command.Input
              autoFocus
              placeholder="Search vessels, chokepoints, workspaces, or commands..."
              className="w-full bg-transparent text-sm text-[#F0F4F8] placeholder-[#718096] focus:outline-none font-sans"
            />
            <kbd className="px-1.5 py-0.5 rounded bg-[#111E2C] border border-[#223548] text-[10px] font-mono text-[#A0B0C3]">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-96 overflow-y-auto p-2 space-y-2 text-xs">
            <Command.Empty className="py-6 text-center text-[#718096] font-mono">
              No matching commands or entities.
            </Command.Empty>

            <Command.Group
              heading="Workspaces"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[#718096]"
            >
              {[
                { id: 'overview', label: 'Open Global Overview', icon: Globe2 },
                { id: 'fleet', label: 'Open Fleet Intelligence', icon: Ship },
                { id: 'chokepoints', label: 'Open Chokepoint Intelligence', icon: Anchor },
                { id: 'markets', label: 'Open Energy Markets', icon: TrendingUp },
                { id: 'risk', label: 'Open Global Risk', icon: ShieldAlert },
                { id: 'supply', label: 'Open Supply Chain Intelligence', icon: GitBranch },
                { id: 'simulator', label: 'Open Crisis Simulation', icon: Zap },
                { id: 'intel', label: 'Open Intelligence Centre', icon: Radio },
                { id: 'settings', label: 'Open Settings', icon: Settings },
              ].map((ws) => {
                const Icon = ws.icon;
                return (
                  <Command.Item
                    key={ws.id}
                    onSelect={() => run(() => setActiveSection(ws.id as never))}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D] aria-selected:text-[#38C8EC]"
                  >
                    <Icon size={14} />
                    <span>{ws.label}</span>
                  </Command.Item>
                );
              })}
            </Command.Group>

            <Command.Group
              heading="Chokepoints (Focus Camera)"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[#718096]"
            >
              {chokepoints.map((cp) => (
                <Command.Item
                  key={cp.id}
                  onSelect={() =>
                    run(() => {
                      setActiveSection('overview');
                      flyTo(cp.lat, cp.lon, 1.65);
                      onSelectChokepoint(cp);
                    })
                  }
                  className="flex items-center justify-between px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
                >
                  <span className="flex items-center gap-2">
                    <Anchor size={13} className="text-[#38C8EC]" />
                    Focus {cp.name}
                  </span>
                  <span className="font-mono text-[11px] text-[#A0B0C3]">
                    Risk {cp.disruptionRiskScore}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Vessels"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[#718096]"
            >
              {vessels.slice(0, 12).map((v) => (
                <Command.Item
                  key={v.imo}
                  onSelect={() =>
                    run(() => {
                      setActiveSection('overview');
                      flyTo(v.lat, v.lon, 1.75);
                      onSelectVessel(v);
                    })
                  }
                  className="flex items-center justify-between px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
                >
                  <span className="flex items-center gap-2">
                    <Ship size={13} className="text-[#2DD4BF]" />
                    {v.name} ({v.imo})
                  </span>
                  <span className="font-mono text-[11px] text-[#A0B0C3]">
                    {v.cargoGrade}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Globe & System Controls"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[#718096]"
            >
              <Command.Item
                onSelect={() => run(() => setViewMode('3d'))}
                className="flex items-center gap-2 px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
              >
                <Globe2 size={13} /> Switch to 3D Globe
              </Command.Item>
              <Command.Item
                onSelect={() => run(() => setViewMode('2d'))}
                className="flex items-center gap-2 px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
              >
                <MapIcon size={13} /> Switch to 2D Map
              </Command.Item>
              <Command.Item
                onSelect={() => run(resetCamera)}
                className="flex items-center gap-2 px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
              >
                <RotateCcw size={13} /> Reset Globe Camera
              </Command.Item>
              <Command.Item
                onSelect={() => run(() => toggleLayer('routes'))}
                className="flex items-center gap-2 px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
              >
                <Layers size={13} /> Toggle Shipping Routes
              </Command.Item>
              <Command.Item
                onSelect={() => run(() => toggleLayer('riskOverlay'))}
                className="flex items-center gap-2 px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
              >
                <Layers size={13} /> Toggle Risk Overlay
              </Command.Item>
              <Command.Item
                onSelect={() => run(togglePresentationMode)}
                className="flex items-center gap-2 px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
              >
                <Monitor size={13} /> Toggle Presentation Mode
              </Command.Item>
              <Command.Item
                onSelect={() =>
                  run(() => document.documentElement.requestFullscreen?.().catch(() => {}))
                }
                className="flex items-center gap-2 px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
              >
                <Maximize2 size={13} /> Enter Fullscreen
              </Command.Item>
              {(['low', 'medium', 'high'] as const).map((preset) => (
                <Command.Item
                  key={preset}
                  onSelect={() => run(() => setGraphicsPreset(preset))}
                  className="flex items-center gap-2 px-2.5 py-2 rounded cursor-pointer text-[#F0F4F8] aria-selected:bg-[#192A3D]"
                >
                  <Settings size={13} /> Graphics Quality: {preset.toUpperCase()}
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
