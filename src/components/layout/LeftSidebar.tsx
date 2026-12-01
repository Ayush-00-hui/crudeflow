// ============================================================
// LeftSidebar.tsx — 9-Workspace Ocean Intelligence Navigation
// ============================================================

import type { ComponentType } from 'react';
import {
  Globe2,
  Ship,
  Anchor,
  TrendingUp,
  ShieldAlert,
  GitBranch,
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
  { id: 'chokepoints', label: 'Chokepoint Intelligence', icon: Anchor },
  { id: 'markets', label: 'Energy Markets', icon: TrendingUp },
  { id: 'risk', label: 'Global Risk', icon: ShieldAlert },
  { id: 'supply', label: 'Supply Chain', icon: GitBranch },
  { id: 'simulator', label: 'Crisis Simulation', icon: Zap },
  { id: 'intel', label: 'Intelligence Centre', icon: Radio },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function LeftSidebar() {
  const activeSection = useAppStore((s) => s.activeSection);
  const setActiveSection = useAppStore((s) => s.setActiveSection);
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);

  return (
    <aside
      aria-label="Workspace navigation"
      className={`shrink-0 border-r border-[#223548] bg-[#070D15] flex flex-col justify-between transition-all duration-200 z-30 ${
        collapsed ? 'w-12' : 'w-56'
      }`}
    >
      <nav className="flex flex-col gap-0.5 p-1.5 pt-2.5 overflow-y-auto">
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
                  ? 'bg-[#111E2C] text-[#38C8EC] border border-[#223548]'
                  : 'text-[#A0B0C3] hover:text-[#F0F4F8] hover:bg-[#0C1521] border border-transparent'
              }`}
            >
              <Icon
                size={15}
                className={`shrink-0 ${
                  isActive ? 'text-[#38C8EC]' : 'text-[#A0B0C3] group-hover:text-[#F0F4F8]'
                }`}
              />
              {!collapsed && (
                <span className="text-xs font-medium tracking-tight truncate">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-[#223548] p-2 flex flex-col gap-2">
        <button
          onClick={toggleSidebar}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex items-center justify-center gap-1.5 py-1.5 rounded text-[11px] font-mono text-[#A0B0C3] hover:text-[#F0F4F8] hover:bg-[#0C1521] transition-colors"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          {!collapsed && <span>COLLAPSE</span>}
        </button>
      </div>
    </aside>
  );
}
