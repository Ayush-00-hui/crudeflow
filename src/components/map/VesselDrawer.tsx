// ============================================================
// VesselDrawer — Slide-in inspection panel for vessels
// ============================================================

import { useState, useEffect } from 'react';
import { X, Navigation, Package, MapPin, AlertTriangle, Clock, Gauge, BrainCircuit, Box } from 'lucide-react';
import type { Vessel } from '../../types';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfidenceBar } from '../ui/ConfidenceBar';
import { formatSpeed, formatEta, formatCargo } from '../../utils/formatters';
import { mlClient } from '../../services/mlClient';
import { useAppStore } from '../../stores/useAppStore';

interface VesselDrawerProps {
  vessel: Vessel | null;
  onClose: () => void;
}

const aisTypeLabel = {
  spoofing: 'AIS Spoofing',
  dark_activity: 'Dark Activity',
  route_deviation: 'Route Deviation',
  speed_anomaly: 'Speed Anomaly',
};

export function VesselDrawer({ vessel, onClose }: VesselDrawerProps) {
  const [mlData, setMlData] = useState<any | null>(null);
  const openVesselInspection = useAppStore((s) => s.openVesselInspection);

  useEffect(() => {
    if (!vessel) {
      setMlData(null);
      return;
    }
    mlClient
      .getVesselAnomalies(vessel.imo)
      .then(setMlData)
      .catch(() => setMlData(null));
  }, [vessel]);

  if (!vessel) return null;

  const hasFlags = vessel.aisFlags.length > 0;

  return (
    <div className="absolute right-0 top-0 bottom-0 w-80 z-30 flex flex-col">
      <div className="glass-panel h-full border-l border-white/8 rounded-none flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <StatusBadge level={vessel.riskLevel} pulse={hasFlags} />
              <span className="text-[9px] font-mono text-zinc-500 tracking-widest">{vessel.type}</span>
            </div>
            <h3 className="text-sm font-bold text-white leading-tight">{vessel.name}</h3>
            <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
              {vessel.flagEmoji} {vessel.flag} · {vessel.imo}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => openVesselInspection(vessel.imo)}
              title="Open 3D Tanker Inspection"
              className="flex items-center gap-1 px-2 py-1 rounded bg-[#101B2D] border border-[#203247] hover:border-[#38BDF8] text-[9px] font-mono text-[#38BDF8] transition-colors"
            >
              <Box size={11} />
              <span>3D</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/10 rounded transition-colors text-zinc-500 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* AIS Flags */}
        {hasFlags && (
          <div className="px-4 py-3 border-b border-red-500/20 bg-red-500/5">
            <div className="flex items-center gap-1.5 mb-2">
              <AlertTriangle size={10} className="text-red-400" />
              <span className="text-[9px] font-mono text-red-400 uppercase tracking-widest font-bold">
                AI Anomaly Flags ({vessel.aisFlags.length})
              </span>
            </div>
            <div className="space-y-3">
              {vessel.aisFlags.map((flag, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 bg-red-500/20 border border-red-500/30 rounded text-[9px] font-mono font-bold text-red-400">
                      {aisTypeLabel[flag.type]}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-relaxed">{flag.description}</p>
                  <ConfidenceBar confidence={flag.confidence} label="Detection Confidence" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ML Anomaly Score & Model Attribution */}
        {mlData && (
          <div className="px-4 py-3 border-b border-white/5 bg-zinc-950/60">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <BrainCircuit size={11} className="text-cyan-400" />
                <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest font-bold">
                  ML IsolationForest Model
                </span>
              </div>
              <span className={`text-[9px] font-mono font-bold ${mlData.anomalyScore > 60 ? 'text-red-400' : mlData.anomalyScore > 30 ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                {mlData.anomalyScore} / 100 THREAT
              </span>
            </div>

            <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500 mb-1">
              <span>Corridor Divergence</span>
              <span className="text-zinc-300 font-semibold">{mlData.corridorDistanceNm ?? 0} nm</span>
            </div>

            {mlData.anomalies && mlData.anomalies.length > 0 && mlData.anomalies[0].recommendation && (
              <div className="mt-2 p-2 bg-white/3 border border-white/5 rounded text-[9px] text-zinc-400 leading-relaxed">
                <span className="text-cyan-400 font-mono font-bold block mb-0.5">ML Recommendation:</span>
                {mlData.anomalies[0].recommendation}
              </div>
            )}
          </div>
        )}

        {/* Voyage info */}
        <div className="p-4 border-b border-white/5 space-y-3">
          <div className="flex items-start gap-2">
            <Package size={11} className="text-cyan-500 mt-0.5 shrink-0" />
            <div>
              <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Cargo</div>
              <div className="text-xs font-mono font-semibold text-white">{vessel.cargoGrade}</div>
              <div className="text-[10px] font-mono text-zinc-500">{formatCargo(vessel.cargoVolume)}</div>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <MapPin size={11} className="text-emerald-500 mt-0.5 shrink-0" />
            <div>
              <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Origin</div>
              <div className="text-xs font-mono font-semibold text-white">{vessel.originPort}</div>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <MapPin size={11} className="text-amber-500 mt-0.5 shrink-0" />
            <div>
              <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">Destination Refinery</div>
              <div className="text-xs font-mono font-semibold text-white">{vessel.destinationRefinery}</div>
            </div>
          </div>
        </div>

        {/* Navigation metrics */}
        <div className="p-4 grid grid-cols-3 gap-2">
          <div className="bg-white/3 rounded-lg p-2.5 border border-white/5">
            <div className="flex items-center gap-1 mb-1">
              <Gauge size={9} className="text-zinc-500" />
              <span className="text-[8px] font-mono text-zinc-500 uppercase">Speed</span>
            </div>
            <div className="text-sm font-mono font-bold text-white">{formatSpeed(vessel.speed)}</div>
          </div>

          <div className="bg-white/3 rounded-lg p-2.5 border border-white/5">
            <div className="flex items-center gap-1 mb-1">
              <Navigation size={9} className="text-zinc-500" />
              <span className="text-[8px] font-mono text-zinc-500 uppercase">Heading</span>
            </div>
            <div className="text-sm font-mono font-bold text-white">{vessel.heading}°</div>
          </div>

          <div className="bg-white/3 rounded-lg p-2.5 border border-white/5">
            <div className="flex items-center gap-1 mb-1">
              <Clock size={9} className="text-zinc-500" />
              <span className="text-[8px] font-mono text-zinc-500 uppercase">ETA</span>
            </div>
            <div className="text-sm font-mono font-bold text-white">{formatEta(vessel.etaDays)}</div>
          </div>
        </div>

        {/* Position */}
        <div className="px-4 pb-4">
          <div className="bg-white/3 rounded-lg p-3 border border-white/5">
            <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Current Position</div>
            <div className="font-mono text-xs text-cyan-400">
              {vessel.lat.toFixed(4)}°{vessel.lat >= 0 ? 'N' : 'S'}, {vessel.lon.toFixed(4)}°{vessel.lon >= 0 ? 'E' : 'W'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
