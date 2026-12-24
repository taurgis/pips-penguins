/**
 * @file The ice in the water of the start screen: icebergs far off, small floes
 * in the foreground, and the picture of the land in the sea.
 */

import { Color, ShapeUtils, Vector2 } from 'three';
import { shelf, SHINE_LIFT } from '../places/icebergs.js';
import { mixed, wave } from './coast-brush.js';
import { HORIZON, WATER } from './layout.js';

/** The colour of the sea at a distance: light at the horizon, deeper towards the child. */
export function seaAt(sea, z) {
  return mixed(sea.far, Math.min(1, Math.max(0, (z - HORIZON) / 4.5)), sea.deep);
}

/** The light water round an oval, as an outline for `shelf`. */
function oval(x, z, rx, rz) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return [x + Math.cos(a) * rx, z + Math.sin(a) * rz, Math.cos(a), Math.sin(a)];
  });
}

/**
 * An iceberg in the sea: facets, a bright waterline and, in `shine`, the ice that
 * glows under water. A table is flat on top. `tone.berg`: ice in the light, in
 * the shade and at the waterline.
 */
export function berg(brush, shine, tone, { x, z, size, seed, table = false }) {
  const r = (n) => wave(n, seed);
  const [light, dark, glow] = tone.berg;
  const y = WATER + 0.01;
  // The further off, the more of the sky's colour.
  const haze = 0.34 * (1 - Math.min(1, Math.max(0, (z - HORIZON) / 4.5)));
  const c = (colour, more = 0) => mixed(colour, haze + more, tone.sky);
  const at = (dx, dy, dz = 0) => [x + dx * size, y + dy * size, z + dz * size];
  const p = [
    at(-0.95, 0, 0.1), at(-0.42, 0, 0.42), at(0.2, 0, 0.5), at(0.72, 0, 0.3), at(1, 0, 0),
    ...(table
      ? [at(-0.84, 0.46 + r(1) * 0.06), at(-0.34, 0.5 + r(2) * 0.05, 0.2), at(0.2, 0.47 + r(3) * 0.06, 0.2), at(0.86, 0.46 + r(4) * 0.05, 0.1),
        at(-0.5, 0.62, 0), at(0.5, 0.6, 0)]
      : [at(-0.72, 0.42 + r(1) * 0.2), at(-0.3, 0.5 + r(2) * 0.2, 0.2), at(0.16, 0.62 + r(3) * 0.2, 0.2), at(0.68, 0.34 + r(4) * 0.2, 0.1),
        at(-0.36 + r(5) * 0.2, 0.95 + r(6) * 0.45, 0), at(0.22 + r(7) * 0.2, 0.8 + r(8) * 0.3, 0)]),
  ];
  const [white, mid, blue, deep] = [c(light), c(light).lerp(c(dark), 0.35), c(dark), c(dark).lerp(c(tone.shade), 0.35)];
  const foot = c(glow);
  brush.tri(p[0], p[1], p[5], foot, foot, mid);
  brush.tri(p[1], p[6], p[5], foot, white, white);
  brush.tri(p[1], p[2], p[6], foot, foot, mid);
  brush.tri(p[2], p[7], p[6], foot, blue, mid);
  brush.tri(p[2], p[3], p[7], foot, foot, deep);
  brush.tri(p[3], p[8], p[7], foot, blue, blue);
  brush.tri(p[3], p[4], p[8], foot, foot, deep);
  brush.tri(p[5], p[6], p[9], white, white, white);
  brush.tri(p[6], p[7], p[9], mid, mid, white);
  brush.tri(p[7], p[10], p[9], blue, mid, mid);
  brush.tri(p[7], p[8], p[10], deep, deep, blue);
  shine.push(shelf(oval(x, z + 0.2 * size, size * 0.98, size * 0.36), tone.shine, WATER + SHINE_LIFT, 0.2));
}

/**
 * The edge of a small floe: a many-cornered piece, no two sides alike, as
 * [x, z, the way out as x, z], clockwise seen from above.
 */
export function piece(x, z, size, seed) {
  const n = 11;
  const at = Array.from({ length: n }, (_, i) => {
    const a = ((i + (wave(i, seed) - 0.5) * 0.7) / n) * Math.PI * 2;
    const r = size * (0.72 + wave(i, seed + 3) * 0.5);
    return [x + Math.cos(a) * r, z + Math.sin(a) * r * 0.78];
  });
  return at.map(([px, pz], i) => {
    const [ax, az] = at[(i + n - 1) % n];
    const [bx, bz] = at[(i + 1) % n];
    const length = Math.hypot(bx - ax, bz - az) || 1;
    return [px, pz, (bz - az) / length, (ax - bx) / length];
  });
}

/**
 * A small floe as in the levels: a wavy edge, a thick blue side and light water
 * round it. It bobs a little.
 */
export function floe(brush, shine, tone, { x, z, size, seed }) {
  const outline = piece(x, z, size, seed);
  const [top, wall] = tone.floe.map((colour) => new Color(colour));
  const high = WATER + 0.075 + size * 0.09;
  // Barely under the water: nothing in the picture behind hides what is (backdrop.js).
  const low = WATER - 0.015;
  const white = new Color(tone.berg[0]);
  brush.bob = [seed * 1.7, 0.014];
  const points = outline.map(([px, pz]) => new Vector2(px, pz));
  for (const [i, j, k] of ShapeUtils.triangulateShape(points, [])) {
    brush.tri([points[i].x, high, points[i].y], [points[j].x, high, points[j].y], [points[k].x, high, points[k].y], white);
  }
  outline.forEach(([ax, az, nx], i) => {
    const [bx, bz, mx] = outline[(i + 1) % outline.length];
    // In the light on the left, in the shade on the right.
    const [near, far] = [nx, mx].map((n) => top.clone().lerp(wall, Math.min(1, Math.max(0, 0.55 + n * 0.45))));
    const edge = high - 0.03;
    brush.quad([ax, edge, az], [bx, edge, bz], [bx, high, bz], [ax, high, az], white.clone().lerp(near, 0.3), white.clone().lerp(far, 0.3), white, white);
    brush.quad([ax, low, az], [bx, low, bz], [bx, edge, bz], [ax, edge, az], near.clone().multiplyScalar(0.8), far.clone().multiplyScalar(0.8), far, near);
  });
  brush.bob = [0, 0];
  shine.push(shelf(outline, tone.shine, WATER + SHINE_LIFT, 0.22));
}

/** Land in the sea, upside down and broken by the waves. */
export function mirrored(brush, tone, sea, { x, wide, high, seed }) {
  const lean = (wave(1, seed) - 0.5) * wide * 0.4;
  const c = mixed(tone.lit, 0.55, sea.far);
  for (let i = 0; i < 6; i += 1) {
    const [k0, k1] = [i / 6, (i + 0.62) / 6];
    const row = (k) => [HORIZON + 0.03 + k * high * 1.5, (1 - k) * wide * 0.86, lean * k];
    const [z0, w0, l0] = row(k0);
    const [z1, w1, l1] = row(k1);
    const shade = (z) => c.clone().lerp(seaAt(sea, z), 0.35 + k0 * 0.55);
    const y = WATER + 0.004;
    brush.quad([x + l0 - w0, y, z0], [x + l0 + w0, y, z0], [x + l1 + w1, y, z1], [x + l1 - w1, y, z1], shade(z0), shade(z0), shade(z1), shade(z1));
  }
}
