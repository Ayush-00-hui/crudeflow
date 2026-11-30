// ============================================================
// CrudeFlow — Formatting utilities
// ============================================================

/** Format a crude price (USD/bbl) */
export function formatPrice(value: number, decimals = 2): string {
  return `$${value.toFixed(decimals)}`;
}

/** Format as millions of barrels per day */
export function formatMbbd(value: number): string {
  return `${value.toFixed(2)} Mbbl/d`;
}

/** Format as millions of barrels */
export function formatMmbbl(value: number): string {
  return `${value.toFixed(1)} Mmbbl`;
}

/** Format % change with sign */
export function formatPct(value: number, decimals = 2): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

/** Format knots */
export function formatSpeed(knots: number): string {
  return `${knots.toFixed(1)} kn`;
}

/** Format ETA days */
export function formatEta(days: number): string {
  if (days < 1) return `${Math.round(days * 24)}h`;
  if (days < 2) return `${days.toFixed(1)}d`;
  return `${Math.round(days)}d`;
}

/** Format a risk score 0–100 */
export function formatRiskScore(score: number): string {
  return `${Math.round(score)}/100`;
}

/** Format confidence 0–1 as percentage */
export function formatConfidence(c: number): string {
  return `${Math.round(c * 100)}%`;
}

/** Relative time (e.g. "3m ago", "just now") */
export function formatRelativeTime(date: Date | string | number): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) return 'just now';
  const diff = (Date.now() - parsed.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

/** Format vessel cargo volume (thousands of barrels) */
export function formatCargo(kbbl: number): string {
  if (kbbl >= 1000) return `${(kbbl / 1000).toFixed(1)}Mbbl`;
  return `${kbbl}Kbbl`;
}

/** Map risk level to color class */
export function riskColor(level: 'normal' | 'elevated' | 'critical'): string {
  switch (level) {
    case 'normal': return '#10b981';    // emerald-500
    case 'elevated': return '#f59e0b';  // amber-500
    case 'critical': return '#ef4444';  // red-500
    default: return '#6b7280';
  }
}

/** Map alert severity to color */
export function severityColor(severity: 'info' | 'warning' | 'critical'): string {
  switch (severity) {
    case 'info': return '#3b82f6';
    case 'warning': return '#f59e0b';
    case 'critical': return '#ef4444';
    default: return '#6b7280';
  }
}
