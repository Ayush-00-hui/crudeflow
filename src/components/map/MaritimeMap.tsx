// ============================================================
// MaritimeMap — Interactive SVG world maritime map centerpiece
// ============================================================

import { useRef, useState } from 'react';
import type { Vessel, Chokepoint, ShippingLane } from '../../types';
import { SHIPPING_LANES } from '../../data/mockVessels';
import { lonLatToPixel, buildRoutePath } from '../../utils/geoProjection';
import { ChokepointDrawer } from './ChokepointDrawer';
import { VesselDrawer } from './VesselDrawer';
import { riskColor } from '../../utils/formatters';

// Simplified world land polygons as SVG path (equirectangular projection, 1400x700)


interface MaritimeMapProps {
  vessels: Vessel[];
  chokepoints: Chokepoint[];
  onVesselClick: (vessel: Vessel) => void;
  onChokepointClick: (chokepoint: Chokepoint) => void;
  selectedVessel: Vessel | null;
  selectedChokepoint: Chokepoint | null;
  onCloseVessel: () => void;
  onCloseChokepoint: () => void;
}

const MAP_W = 1400;
const MAP_H = 700;

function ShippingLaneComponent({ lane }: { lane: ShippingLane }) {
  const pathD = buildRoutePath(lane.waypoints, MAP_W, MAP_H);
  const color = riskColor(lane.riskLevel);
  const id = `lane-${lane.id}`;

  return (
    <g>
      {/* Glow base */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeOpacity="0.08"
        strokeLinecap="round"
      />
      {/* Main lane */}
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeOpacity="0.35"
        strokeLinecap="round"
        strokeDasharray="8 4"
      />
      {/* Animated flow */}
      <path
        id={id}
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeOpacity="0.9"
        strokeLinecap="round"
        strokeDasharray="20 200"
        style={{
          animation: `flowAnim ${8 + lane.animationOffset * 0.1}s linear infinite`,
          animationDelay: `${-lane.animationOffset * 0.3}s`,
        }}
      />
    </g>
  );
}

function VesselMarker({
  vessel,
  onClick,
  isSelected,
}: {
  vessel: Vessel;
  onClick: (v: Vessel) => void;
  isSelected: boolean;
}) {
  const [px, py] = lonLatToPixel(vessel.lon, vessel.lat, MAP_W, MAP_H);
  const color = vessel.color;
  const hasFlags = vessel.aisFlags.length > 0;

  return (
    <g
      transform={`translate(${px}, ${py})`}
      style={{ cursor: 'pointer' }}
      onClick={e => { e.stopPropagation(); onClick(vessel); }}
    >
      {/* Selection ring */}
      {isSelected && (
        <circle r="10" fill="none" stroke={color} strokeWidth="1.5" strokeOpacity="0.9" />
      )}
      {/* Alert ring for flagged vessels */}
      {hasFlags && !isSelected && (
        <circle r="8" fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.5">
          <animate attributeName="r" values="6;10;6" dur="2s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.6;0.1;0.6" dur="2s" repeatCount="indefinite" />
        </circle>
      )}
      {/* Vessel body — small triangle pointing in heading direction */}
      <polygon
        points="0,-5 3,3 -3,3"
        fill={color}
        stroke="rgba(0,0,0,0.5)"
        strokeWidth="0.5"
        transform={`rotate(${vessel.heading})`}
        style={{ filter: `drop-shadow(0 0 3px ${color})` }}
      />
      {/* Dot */}
      <circle r="2" fill={color} style={{ filter: `drop-shadow(0 0 2px ${color})` }} />
    </g>
  );
}

function ChokepointNodeComponent({
  chokepoint,
  onClick,
  isSelected,
}: {
  chokepoint: Chokepoint;
  onClick: (c: Chokepoint) => void;
  isSelected: boolean;
}) {
  const [px, py] = lonLatToPixel(chokepoint.lon, chokepoint.lat, MAP_W, MAP_H);
  const color = riskColor(chokepoint.riskLevel);
  const r = 14;

  return (
    <g
      transform={`translate(${px}, ${py})`}
      style={{ cursor: 'pointer' }}
      onClick={e => { e.stopPropagation(); onClick(chokepoint); }}
    >
      {/* Outer pulse ring */}
      {chokepoint.riskLevel !== 'normal' && (
        <circle r={r + 8} fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.3">
          <animate attributeName="r" values={`${r}; ${r + 14}; ${r}`} dur="3s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.4;0;0.4" dur="3s" repeatCount="indefinite" />
        </circle>
      )}
      {/* Selection ring */}
      {isSelected && (
        <circle r={r + 4} fill="none" stroke={color} strokeWidth="2" strokeOpacity="0.9" />
      )}
      {/* Background */}
      <circle r={r} fill="#0a0a0f" stroke={color} strokeWidth="1.5" />
      <circle r={r - 2} fill={color} fillOpacity="0.1" />
      {/* Risk score */}
      <text
        textAnchor="middle"
        dominantBaseline="middle"
        y="1"
        fontSize="8"
        fontFamily="'JetBrains Mono', monospace"
        fontWeight="bold"
        fill={color}
      >
        {chokepoint.disruptionRiskScore}
      </text>
      {/* Label */}
      <text
        textAnchor="middle"
        y={r + 10}
        fontSize="7"
        fontFamily="'JetBrains Mono', monospace"
        fontWeight="600"
        fill="rgba(255,255,255,0.7)"
        stroke="black"
        strokeWidth="2"
        paintOrder="stroke"
      >
        {chokepoint.shortName.toUpperCase()}
      </text>
    </g>
  );
}

export function MaritimeMap({
  vessels,
  chokepoints,
  onVesselClick,
  onChokepointClick,
  selectedVessel,
  selectedChokepoint,
  onCloseVessel,
  onCloseChokepoint,
}: MaritimeMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewBox] = useState(`0 0 ${MAP_W} ${MAP_H}`);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-[#030712]">
      {/* Map grid lines */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <pattern id="grid" width="140" height="70" patternUnits="userSpaceOnUse">
            <path d={`M 140 0 L 0 0 0 70`} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
          </pattern>
          <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0369a1" stopOpacity="0.04" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
          <style>{`
            @keyframes flowAnim {
              0% { stroke-dashoffset: 220; }
              100% { stroke-dashoffset: 0; }
            }
          `}</style>
        </defs>

        {/* Background gradient */}
        <rect width={MAP_W} height={MAP_H} fill="url(#centerGlow)" />

        {/* Grid */}
        <rect width={MAP_W} height={MAP_H} fill="url(#grid)" />

        {/* Equator & tropics */}
        {[
          { lat: 0, label: 'EQUATOR', opacity: 0.12 },
          { lat: 23.5, label: 'TROPIC OF CANCER', opacity: 0.05 },
          { lat: -23.5, label: 'TROPIC OF CAPRICORN', opacity: 0.05 },
        ].map(({ lat, label, opacity }) => {
          const [, py] = lonLatToPixel(0, lat, MAP_W, MAP_H);
          return (
            <g key={label}>
              <line x1="0" y1={py} x2={MAP_W} y2={py} stroke={`rgba(255,255,255,${opacity})`} strokeWidth="0.8" strokeDasharray="4 8" />
              <text x="8" y={py - 3} fontSize="6" fontFamily="monospace" fill={`rgba(255,255,255,${opacity * 2})`}>{label}</text>
            </g>
          );
        })}

        {/* Shipping Lanes */}
        <g>
          {SHIPPING_LANES.map(lane => (
            <ShippingLaneComponent key={lane.id} lane={lane} />
          ))}
        </g>

        {/* Chokepoint heat zones */}
        {chokepoints.map(cp => {
          const [px, py] = lonLatToPixel(cp.lon, cp.lat, MAP_W, MAP_H);
          const color = riskColor(cp.riskLevel);
          return (
            <circle
              key={`heat-${cp.id}`}
              cx={px}
              cy={py}
              r={40 + cp.disruptionRiskScore * 0.3}
              fill={color}
              fillOpacity="0.04"
              stroke="none"
            />
          );
        })}

        {/* Vessels */}
        <g>
          {vessels.map(v => (
            <VesselMarker
              key={v.imo}
              vessel={v}
              onClick={onVesselClick}
              isSelected={selectedVessel?.imo === v.imo}
            />
          ))}
        </g>

        {/* Chokepoint nodes */}
        <g>
          {chokepoints.map(cp => (
            <ChokepointNodeComponent
              key={cp.id}
              chokepoint={cp}
              onClick={onChokepointClick}
              isSelected={selectedChokepoint?.id === cp.id}
            />
          ))}
        </g>
      </svg>

      {/* Map legend */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-1.5">
        <div className="glass-panel py-2 px-3 text-[9px] font-mono space-y-1.5">
          <div className="text-zinc-500 uppercase tracking-widest mb-1.5">Legend</div>
          {[
            { color: '#10b981', label: 'Normal Flow' },
            { color: '#f59e0b', label: 'Elevated Risk' },
            { color: '#ef4444', label: 'Critical / Disruption' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-2">
              <div className="w-4 h-0.5 rounded" style={{ backgroundColor: color }} />
              <span className="text-zinc-500">{label}</span>
            </div>
          ))}
          <div className="border-t border-white/5 mt-1.5 pt-1.5 flex items-center gap-2">
            <svg width="10" height="10"><polygon points="5,0 9,8 1,8" fill="#10b981" /></svg>
            <span className="text-zinc-500">Vessel (click to inspect)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border border-amber-500 flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-amber-500" />
            </div>
            <span className="text-zinc-500">Chokepoint (click to inspect)</span>
          </div>
        </div>
      </div>

      {/* Inspection drawers */}
      {selectedChokepoint && (
        <ChokepointDrawer chokepoint={selectedChokepoint} onClose={onCloseChokepoint} />
      )}
      {selectedVessel && !selectedChokepoint && (
        <VesselDrawer vessel={selectedVessel} onClose={onCloseVessel} />
      )}
    </div>
  );
}
