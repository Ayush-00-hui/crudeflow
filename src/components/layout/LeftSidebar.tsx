// ============================================================
// LeftSidebar — Collapsible Enterprise Navigation Rail
// ============================================================

import type { ComponentType } from 'react';
import {
  Globe2,
  Ship,
  Anchor,
  TrendingUp,
  ShieldAlert,
  Zap,
  Radio,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAppStore, type NavSection } from '../../stores/useAppStore';

interface NavItem {
  id: NavSection;
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Global Overview', icon: Globe2 },
  { id: 'fleet', label: 'Fleet Intelligence', icon: Ship },
  { id: 'chokepoints', label: 'Chokepoint Monitoring', icon: Anchor },
  { id: 'markets', label: 'Market Analytics', icon: TrendingUp },
  { id: 'risk', label: 'Risk Intelligence', icon: ShieldAlert },
  { id: 'simulator', label: 'Crisis Simulator', icon: Zap },
  { id: 'intel', label: 'Intelligence Feed', icon: Radio },
  { id: 'settings', label: 'System Settings', icon: Settings },
];

export function LeftSidebar() {
  const activeSection = useAppStore((s) => s.activeSection);
  const setActiveSection = useAppStore((s) => s.setActiveSection);
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);

  return (
    <aside
      aria-label="Primary navigation"
      className={`shrink-0 border-r border-[#203247] bg-[#0B1220] flex flex-col justify-between transition-all duration-200 z-30 ${
        collapsed ? 'w-12' : 'w-52'
      }`}
    >
      <nav className="flex flex-col gap-0.5 p-1.5 pt-2.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              title={collapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex items-center gap-2.5 px-2.5 py-2 rounded text-left transition-colors ${
                isActive
                  ? 'bg-[#101B2D] text-[#38BDF8] border border-[#203247]'
                  : 'text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#101B2D]/60 border border-transparent'
              }`}
            >
              <Icon
                size={15}
                className={`shrink-0 ${
                  isActive ? 'text-[#38BDF8]' : 'text-[#94A3B8] group-hover:text-[#E2E8F0]'
                }`}
              />
              {!collapsed && (
                <span className="text-[11px] font-medium tracking-tight truncate">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom collapse control + data disclaimer */}
      <div className="border-t border-[#203247] p-2 flex flex-col gap-2">
        {!collapsed && (
          <div className="px-2 py-1.5 rounded bg-[#050A12] border border-[#203247]/70 text-[9px] font-mono text-[#94A3B8] leading-relaxed">
            <span className="text-[#14B8A6] font-semibold">DATA NOTICE:</span>{' '}
            Telemetry, AIS &amp; briefs are simulated for demonstration.
          </div>
        )}
        <button
          onClick={toggleSidebar}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex items-center justify-center gap-1.5 py-1.5 rounded text-[10px] font-mono text-[#94A3B8] hover:text-[#E2E8F0] hover:bg-[#101B2D] transition-colors"
        >
          {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
          {!collapsed && <span>COLLAPSE</span>}
        </button>
      </div>
    </aside>
  );
}
