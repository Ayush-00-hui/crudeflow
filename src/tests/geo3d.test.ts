import { describe, expect, it } from 'vitest';
import {
  GLOBE_RADIUS,
  buildSphericalRoutePoints,
  getSurfaceOrientation,
  latLonToVector3,
} from '../utils/geo3d';

describe('geo3d coordinate math', () => {
  it('maps (lat, lon) onto sphere of exact GLOBE_RADIUS', () => {
    const p = latLonToVector3(26.5, 56.3, GLOBE_RADIUS);
    expect(p.length()).toBeCloseTo(GLOBE_RADIUS, 5);
  });

  it('places North Pole at +Y and South Pole at -Y', () => {
    const north = latLonToVector3(90, 0, 1);
    const south = latLonToVector3(-90, 0, 1);
    expect(north.y).toBeCloseTo(1, 5);
    expect(south.y).toBeCloseTo(-1, 5);
  });

  it('generates valid unit quaternion for surface orientation', () => {
    const q = getSurfaceOrientation(12.6, 43.5, 135);
    expect(q.length()).toBeCloseTo(1, 5);
  });

  it('interpolates spherical route points without NaN', () => {
    const pts = buildSphericalRoutePoints(
      [
        [56.3, 26.5],
        [43.5, 12.6],
        [32.3, 30.5],
      ],
      1.005,
      8
    );
    expect(pts.length).toBeGreaterThan(10);
    for (const pt of pts) {
      expect(Number.isNaN(pt.x)).toBe(false);
      expect(pt.length()).toBeCloseTo(1.005, 4);
    }
  });
});
