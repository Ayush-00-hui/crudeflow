// ============================================================
// useChokepointInspector — Chokepoint selection & drawer state
// ============================================================

import { useState, useCallback } from 'react';
import type { Chokepoint } from '../types';

export function useChokepointInspector() {
  const [selectedChokepoint, setSelectedChokepoint] = useState<Chokepoint | null>(null);

  const openChokepoint = useCallback((chokepoint: Chokepoint) => {
    setSelectedChokepoint(chokepoint);
  }, []);

  const closeChokepoint = useCallback(() => {
    setSelectedChokepoint(null);
  }, []);

  return { selectedChokepoint, openChokepoint, closeChokepoint };
}
