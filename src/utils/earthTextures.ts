// ============================================================
// earthTextures.ts — Local Natural Earth Texture & Border Builder
// Uses bundled world-atlas + topojson-client (100% offline-capable)
// ============================================================

import * as THREE from 'three';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countries110m from 'world-atlas/countries-110m.json';
import { latLonToVector3, GLOBE_RADIUS } from './geo3d';

export interface EarthTextureBundle {
  dayTexture: THREE.CanvasTexture;
  specularTexture: THREE.CanvasTexture;
  cloudTexture: THREE.CanvasTexture;
}

/**
 * Draw a GeoJSON polygon ring onto a 2D equirectangular canvas.
 * Handles antimeridian jumps so polygons don't streak across the map.
 */
function drawRing(
  ctx: CanvasRenderingContext2D,
  ring: number[][],
  width: number,
  height: number
) {
  if (ring.length === 0) return;
  const toX = (lon: number) => ((lon + 180) / 360) * width;
  const toY = (lat: number) => ((90 - lat) / 180) * height;

  ctx.moveTo(toX(ring[0][0]), toY(ring[0][1]));
  for (let i = 1; i < ring.length; i++) {
    const prevLon = ring[i - 1][0];
    const currLon = ring[i][0];
    if (Math.abs(currLon - prevLon) > 180) {
      ctx.moveTo(toX(currLon), toY(ring[i][1]));
    } else {
      ctx.lineTo(toX(currLon), toY(ring[i][1]));
    }
  }
}

/**
 * Generate high-resolution equirectangular Earth textures from Natural Earth data.
 */
export function buildEarthTextures(resolution: 'low' | 'medium' | 'high'): EarthTextureBundle {
  const width = resolution === 'low' ? 1024 : resolution === 'medium' ? 1536 : 2048;
  const height = width / 2;

  // 1. Day / Base Albedo Canvas
  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = width;
  dayCanvas.height = height;
  const ctx = dayCanvas.getContext('2d')!;

  // Deep ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#071324');
  oceanGrad.addColorStop(0.25, '#050E1C');
  oceanGrad.addColorStop(0.5, '#061326');
  oceanGrad.addColorStop(0.75, '#050E1C');
  oceanGrad.addColorStop(1, '#081528');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle graticule (lat/lon grid)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
  ctx.lineWidth = Math.max(0.5, width / 2048);
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Extract Natural Earth countries
  const topo = countries110m as unknown as Topology<{
    countries: GeometryCollection;
    land: GeometryCollection;
  }>;
  const countries = feature(topo, topo.objects.countries);

  // 2. Specular / Ocean Mask Canvas (white = ocean specular, dark = matte land)
  const specCanvas = document.createElement('canvas');
  specCanvas.width = width;
  specCanvas.height = height;
  const specCtx = specCanvas.getContext('2d')!;
  specCtx.fillStyle = '#3a4a5e';
  specCtx.fillRect(0, 0, width, height);

  // Draw continents on both canvases
  ctx.beginPath();
  specCtx.beginPath();

  for (const feat of countries.features) {
    const geom = feat.geometry;
    if (!geom) continue;
    if (geom.type === 'Polygon') {
      for (const ring of geom.coordinates) {
        drawRing(ctx, ring, width, height);
        drawRing(specCtx, ring, width, height);
      }
    } else if (geom.type === 'MultiPolygon') {
      for (const poly of geom.coordinates) {
        for (const ring of poly) {
          drawRing(ctx, ring, width, height);
          drawRing(specCtx, ring, width, height);
        }
      }
    }
  }

  // Coastal shelf glow
  ctx.shadowColor = 'rgba(56, 189, 248, 0.25)';
  ctx.shadowBlur = width / 256;
  ctx.fillStyle = '#111E32';
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = '#2B4A6E';
  ctx.lineWidth = Math.max(0.8, width / 1400);
  ctx.stroke();

  specCtx.fillStyle = '#050505';
  specCtx.fill();

  // 3. Subtle Cloud Layer Canvas
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 1024;
  cloudCanvas.height = 512;
  const cloudCtx = cloudCanvas.getContext('2d')!;
  cloudCtx.clearRect(0, 0, 1024, 512);

  // Deterministic pseudo-random soft cloud bands
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 240; i++) {
    const cx = rand() * 1024;
    const cy = 40 + rand() * 432;
    const rx = 25 + rand() * 85;
    const ry = 5 + rand() * 16;
    const alpha = 0.02 + rand() * 0.05;
    const g = cloudCtx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    g.addColorStop(0, `rgba(226, 232, 240, ${alpha})`);
    g.addColorStop(1, 'rgba(226, 232, 240, 0)');
    cloudCtx.fillStyle = g;
    cloudCtx.save();
    cloudCtx.translate(cx, cy);
    cloudCtx.scale(1, ry / rx);
    cloudCtx.beginPath();
    cloudCtx.arc(0, 0, rx, 0, Math.PI * 2);
    cloudCtx.fill();
    cloudCtx.restore();
  }

  const dayTexture = new THREE.CanvasTexture(dayCanvas);
  dayTexture.colorSpace = THREE.SRGBColorSpace;
  dayTexture.anisotropy = 4;

  const specularTexture = new THREE.CanvasTexture(specCanvas);
  const cloudTexture = new THREE.CanvasTexture(cloudCanvas);

  return { dayTexture, specularTexture, cloudTexture };
}

/**
 * Build 3D LineSegments geometry for all Natural Earth country borders.
 */
export function buildCountryBordersGeometry(
  radius: number = GLOBE_RADIUS * 1.0018
): THREE.BufferGeometry {
  const topo = countries110m as unknown as Topology<{
    countries: GeometryCollection;
  }>;
  const borderMesh = mesh(topo, topo.objects.countries);

  const positions: number[] = [];

  const pushLine = (coords: readonly (readonly number[])[]) => {
    for (let i = 0; i < coords.length - 1; i++) {
      const [lon1, lat1] = coords[i];
      const [lon2, lat2] = coords[i + 1];
      if (Math.abs(lon2 - lon1) > 180) continue; // skip antimeridian wrap
      const p1 = latLonToVector3(lat1, lon1, radius);
      const p2 = latLonToVector3(lat2, lon2, radius);
      positions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  };

  for (const line of borderMesh.coordinates) {
    pushLine(line);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}
