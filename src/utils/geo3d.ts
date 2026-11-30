// ============================================================
// geo3d.ts — Accurate Lat/Lon <-> 3D Sphere Cartesian Math
// Aligned 1:1 with Three.js SphereGeometry equirectangular UV
// ============================================================

import * as THREE from 'three';

export const GLOBE_RADIUS = 1.0;

/**
 * Convert geographic (lat, lon) in degrees to 3D Cartesian coordinates
 * matching Three.js SphereGeometry UV mapping:
 *   phi   = (lon + 180) * deg2rad
 *   theta = (90 - lat)  * deg2rad
 */
export function latLonToVector3(
  lat: number,
  lon: number,
  radius: number = GLOBE_RADIUS
): THREE.Vector3 {
  const phi = (lon + 180) * (Math.PI / 180);
  const theta = (90 - lat) * (Math.PI / 180);

  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

/**
 * Compute surface normal (unit outward vector) at (lat, lon).
 */
export function latLonToNormal(lat: number, lon: number): THREE.Vector3 {
  return latLonToVector3(lat, lon, 1).normalize();
}

/**
 * Build a Quaternion that places an object tangent to the globe at (lat, lon)
 * with its local +Y axis pointing outward (radial normal) and its local +Z
 * axis pointing along the vessel's compass heading (0° = North, 90° = East).
 */
export function getSurfaceOrientation(
  lat: number,
  lon: number,
  headingDeg: number
): THREE.Quaternion {
  const up = latLonToNormal(lat, lon);

  // Local East and North tangent vectors on the sphere
  const worldNorth = new THREE.Vector3(0, 1, 0);
  const east = new THREE.Vector3().crossVectors(worldNorth, up);
  if (east.lengthSq() < 1e-6) {
    east.set(1, 0, 0);
  } else {
    east.normalize();
  }
  const north = new THREE.Vector3().crossVectors(up, east).normalize();

  const headingRad = (headingDeg * Math.PI) / 180;
  // Forward direction (+Z of vessel model)
  const forward = new THREE.Vector3()
    .addScaledVector(north, Math.cos(headingRad))
    .addScaledVector(east, Math.sin(headingRad))
    .normalize();

  const right = new THREE.Vector3().crossVectors(up, forward).normalize();
  const orthoForward = new THREE.Vector3().crossVectors(right, up).normalize();

  const basis = new THREE.Matrix4().makeBasis(right, up, orthoForward);
  return new THREE.Quaternion().setFromRotationMatrix(basis);
}

/**
 * Interpolate a maritime corridor along waypoints [lon, lat][] onto the
 * globe surface with slight altitude offset so lines never z-fight.
 */
export function buildSphericalRoutePoints(
  waypoints: [number, number][],
  radius: number = GLOBE_RADIUS * 1.006,
  subdivisionsPerSegment: number = 14
): THREE.Vector3[] {
  if (waypoints.length < 2) return [];
  const points: THREE.Vector3[] = [];

  for (let i = 0; i < waypoints.length - 1; i++) {
    const [lon1, lat1] = waypoints[i];
    const [lon2, lat2] = waypoints[i + 1];
    const v1 = latLonToNormal(lat1, lon1);
    const v2 = latLonToNormal(lat2, lon2);

    for (let s = 0; s < subdivisionsPerSegment; s++) {
      const t = s / subdivisionsPerSegment;
      // Spherical linear interpolation (SLERP) along great-circle arc
      const p = new THREE.Vector3().copy(v1).lerp(v2, t).normalize().multiplyScalar(radius);
      points.push(p);
    }
  }

  const [lastLon, lastLat] = waypoints[waypoints.length - 1];
  points.push(latLonToVector3(lastLat, lastLon, radius));
  return points;
}
