// ============================================================
// Mercator projection: lon/lat → pixel coords on the SVG canvas
// ============================================================

export const MAP_WIDTH = 1400;
export const MAP_HEIGHT = 700;

/**
 * Convert geographic coordinates to SVG pixel positions.
 * Uses a simple equirectangular (plate carrée) projection
 * scaled to fit our 1400×700 SVG viewport.
 */
export function lonLatToPixel(
  lon: number,
  lat: number,
  width = MAP_WIDTH,
  height = MAP_HEIGHT
): [number, number] {
  const x = ((lon + 180) / 360) * width;
  // Clamp lat to avoid infinity at poles
  const latRad = Math.max(-85, Math.min(85, lat)) * (Math.PI / 180);
  const mercN = Math.log(Math.tan(Math.PI / 4 + latRad / 2));
  const y = (height / 2) - (height * mercN) / (2 * Math.PI);
  return [x, y];
}

/**
 * Convert pixel coords back to lon/lat (for click hit-testing).
 */
export function pixelToLonLat(
  x: number,
  y: number,
  width = MAP_WIDTH,
  height = MAP_HEIGHT
): [number, number] {
  const lon = (x / width) * 360 - 180;
  const mercN = (height / 2 - y) * (2 * Math.PI) / height;
  const latRad = 2 * Math.atan(Math.exp(mercN)) - Math.PI / 2;
  const lat = latRad * (180 / Math.PI);
  return [lon, lat];
}

/**
 * Compute distance (px) between two svg points.
 */
export function pixelDistance(
  x1: number, y1: number,
  x2: number, y2: number
): number {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

/**
 * Build an SVG path string from an array of [lon, lat] waypoints.
 * Uses smooth cubic bezier curves.
 */
export function buildRoutePath(
  waypoints: [number, number][],
  width = MAP_WIDTH,
  height = MAP_HEIGHT
): string {
  if (waypoints.length < 2) return '';
  const pts = waypoints.map(([lon, lat]) => lonLatToPixel(lon, lat, width, height));
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const mx = (prev[0] + curr[0]) / 2;
    const my = (prev[1] + curr[1]) / 2;
    d += ` Q ${mx.toFixed(1)} ${my.toFixed(1)} ${curr[0].toFixed(1)} ${curr[1].toFixed(1)}`;
  }
  return d;
}
