// ============================================================
// EmptyState.tsx — Informative Empty / Unavailable State
// ============================================================

import type { ReactNode } from 'react';
import { Info } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 rounded bg-[#0C1521] border border-[#223548]">
      <div className="w-9 h-9 rounded-full bg-[#111E2C] border border-[#223548] flex items-center justify-center mb-3">
        <Info size={16} className="text-[#38C8EC]" />
      </div>
      <h3 className="font-display text-sm font-semibold text-[#F0F4F8]">{title}</h3>
      <p className="text-xs text-[#A0B0C3] mt-1 max-w-md leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
