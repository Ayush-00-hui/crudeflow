// ============================================================
// useVesselInspector — Vessel selection & drawer state
// ============================================================

import { useState, useCallback } from 'react';
import type { Vessel } from '../types';

export function useVesselInspector() {
  const [selectedVessel, setSelectedVessel] = useState<Vessel | null>(null);

  const openVessel = useCallback((vessel: Vessel) => {
    setSelectedVessel(vessel);
  }, []);

  const closeVessel = useCallback(() => {
    setSelectedVessel(null);
  }, []);

  return { selectedVessel, openVessel, closeVessel };
}
