/**
 * @file The shapes of the land at the horizon of the start screen: mountains,
 * hills, cliffs and crags seen from the sea, the glacier of the bay, crystals,
 * flags and lamps. All are flat, face the child and have the light of the left
 * painted on. Heights are above the sea.
 */

import { Color } from 'three';
import { mixed, wave } from './coast-brush.js';
import { WATER } from './layout.js';

/** The sea line: everything stands a little into it. */
const FOOT = WATER - 0.02;

/**
 * A mountain: both sides broken in facets, snow on top, its foot lost in haze.
 * @param {ReturnType<import('./coast-brush.js').createBrush>} brush
 * @param {{ lit: string, shade: string, cap: string, sky: string }} tone
 */
export function mountain(brush, tone, { x, z, wide, high, haze, seed, sharp = 0.5 }) {
  const r = (n) => wave(n, seed);
  const top = [x + (r(1) - 0.5) * wide * 0.4, FOOT + high, z];
  const levels = [0, 0.3, 0.62, 1];
  // Three lines from the top down: left edge, crest, right edge.
  const line = (dx, n) => levels.map((k) => [
    top[0] + (x + dx * wide - top[0]) * k + (k > 0 && k < 1 ? (r(n + k * 9) - 0.5) * wide * 0.22 * (0.4 + sharp) : 0),
    top[1] - high * k * (k < 1 ? 0.94 + r(n + k * 5) * 0.12 : 1), z]);
  const [left, inner, crest, outer, right] = [line(-1, 2), line(-0.42, 13), line(0.1 + (r(3) - 0.5) * 0.3, 21), line(0.58, 34), line(1, 47)];
  const paint = (colour, k) => mixed(colour, Math.min(0.95, haze + k * k * 0.45), tone.sky);
  const snow = (k, side) => {
    if (k >= 0.32) return side ? tone.lit : tone.shade;
    return side ? tone.cap : mixed(tone.cap, 0.45, tone.shade);
  };
  [[left, inner, 1, 1], [inner, crest, 1, 0.9], [crest, outer, 0, 1.08], [outer, right, 0, 0.9]].forEach(([a, b, side, shine]) => {
    for (let i = 0; i < 3; i += 1) {
      const [k0, k1] = [levels[i], levels[i + 1]];
      const c0 = paint(snow(k0, side), k0).multiplyScalar(shine);
      const c1 = paint(snow(i ? k1 : 0.31, side), k1).multiplyScalar(shine);
      brush.tri(a[i], a[i + 1], b[i + 1], c0, c1, c1);
      if (i) brush.tri(a[i], b[i + 1], b[i], c0, c1, c0);
    }
  });
}

/**
 * Land below a line that runs from left to right: hills, cliffs and crags. What
 * climbs to the right is in the light, what goes down is in the shade, and snow
 * of thickness `cap(i)` lies on each point of the line.
 * @param {[number, number][]} line [x, height]
 * @param {{ lit: string, shade: string, cap: string, sky: string }} tone
 * @param {{ z: number, haze: number, foot?: number, seed?: number, cap?: (i: number, high: number) => number, soft?: boolean }} how
 *   `foot`: how much more haze lies along the water
 */
export function ridge(brush, line, tone, { z, haze, foot = 0.3, seed = 1, cap = () => 0.07, soft = false }) {
  const air = (colour, more) => mixed(colour, Math.min(0.95, haze + more), tone.sky);
  const n = line.length - 1;
  /** The colour of the face below one stretch of the line. */
  const face = (i) => {
    const [a, b] = [line[i], line[i + 1]];
    const slope = (b[1] - a[1]) / Math.max(0.05, b[0] - a[0]);
    // Round hills turn slowly from light to shade; rock and ice break at once.
    const k = soft
      ? Math.min(1, Math.max(0, 0.5 - slope * 0.55))
      : (slope > 0.12 ? 0.05 : slope < -0.12 ? 0.95 : 0.25 + wave(i, seed) * 0.6);
    return mixed(tone.lit, k, tone.shade);
  };
  for (let i = 0; i < n; i += 1) {
    const [[x0, h0], [x1, h1]] = [line[i], line[i + 1]];
    const here = face(i);
    const left = soft && i ? face(i - 1).lerp(here, 0.5) : here;
    const right = soft && i < n - 1 ? face(i + 1).lerp(here, 0.5) : here;
    const [d0, d1] = [Math.min(h0, cap(i, h0)), Math.min(h1, cap(i + 1, h1))];
    const [snowL, snowR] = [air(tone.cap, 0), air(tone.cap, 0)];
    if (soft) {
      snowL.lerp(air(left, 0), 0.25);
      snowR.lerp(air(right, 0), 0.25);
    } else if (here.equals(new Color(tone.shade)) || h1 < h0) {
      snowL.lerp(new Color(tone.shade), 0.3);
      snowR.lerp(new Color(tone.shade), 0.3);
    }
    brush.quad(
      [x0, FOOT, z], [x1, FOOT, z], [x1, FOOT + h1 - d1, z], [x0, FOOT + h0 - d0, z],
      air(left, foot), air(right, foot), air(right, 0), air(left, 0),
    );
    brush.quad([x0, FOOT + h0 - d0, z], [x1, FOOT + h1 - d1, z], [x1, FOOT + h1, z], [x0, FOOT + h0, z], snowL, snowR, snowR, snowL);
  }
}

/** The line of a round hill, a little uneven. */
export function dome(x, wide, high, seed, bumps = 0.05) {
  const n = 14;
  return /** @type {[number, number][]} */ (Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    const rough = i && i < n ? 1 + (wave(i, seed) - 0.5) * 2 * bumps : 1;
    return [x + Math.cos(a) * wide * 0.5, Math.sin(a) ** 0.85 * high * rough];
  }));
}

/** How high the line of a hill is at x, or 0 beside it. */
export function heightOn(line, x) {
  for (let i = 0; i < line.length - 1; i += 1) {
    const [[x0, h0], [x1, h1]] = [line[i], line[i + 1]];
    if (x >= x0 && x <= x1) return h0 + ((h1 - h0) * (x - x0)) / (x1 - x0 || 1);
  }
  return 0;
}

/**
 * The line of a shelf of ice: flat on top, a little broken, with a steep end.
 * @returns {[number, number][]}
 */
export function cliff(x0, x1, high, seed) {
  const n = Math.max(3, Math.round((x1 - x0) / 0.34));
  const top = Array.from({ length: n + 1 }, (_, i) => /** @type {[number, number]} */ (
    [x0 + ((x1 - x0) * i) / n, high * (0.76 + 0.34 * wave(i >> 1, seed) + 0.1 * wave(i, seed + 5))]));
  return [[x0 - 0.1, 0], ...top, [x1 + 0.1, 0]];
}

/** The deep cracks of a cliff and the blue light at its foot. */
export function cracks(brush, line, tone, { z, haze, seed, glow }) {
  const dark = mixed(mixed(tone.shade, 0.35, '#2f6ea8'), haze, tone.sky);
  line.slice(1, -1).forEach(([x, high], i) => {
    if (wave(i, seed + 7) < 0.45) return;
    const wide = 0.02 + wave(i, seed + 9) * 0.035;
    const deep = high * (0.45 + wave(i, seed + 11) * 0.45);
    brush.tri([x - wide, FOOT, z + 0.002], [x + wide, FOOT, z + 0.002], [x, FOOT + deep, z + 0.002], dark, dark, mixed(tone.shade, haze, tone.sky));
  });
  const light = mixed(glow, haze * 0.5, tone.sky);
  const [x0, x1] = [line[0][0], line[line.length - 1][0]];
  brush.quad([x0, FOOT, z + 0.004], [x1, FOOT, z + 0.004], [x1, FOOT + 0.07, z + 0.004], [x0, FOOT + 0.07, z + 0.004], light, light, mixed(tone.shade, haze, tone.sky), mixed(tone.shade, haze, tone.sky));
}

/** A tongue of ice that comes down between the rocks and ends in the sea. */
export function glacier(brush, tone, { x, z, high, haze }) {
  const rows = 8;
  const air = (colour) => mixed(colour, haze, tone.sky);
  const at = (k) => {
    // From the top, k = 0, to the water, k = 1: it winds and grows wide.
    const mid = x + 0.12 * Math.sin(k * 4.4);
    const half = 0.13 + 0.62 * k ** 2;
    const y = FOOT + 0.14 + (high - 0.14) * (1 - k) ** 1.3;
    return { mid, half, y };
  };
  /** A point on it: across from -1 to 1. */
  const on = (k, across, lift = 0) => {
    const { mid, half, y } = at(k);
    return [mid + half * across, y - 0.03 * (1 - across * across) + lift, z + (lift ? 0.002 : 0)];
  };
  const [white, shade, crack] = [air('#f4fffc'), air('#c4e8e1'), air('#7cc4bd')];
  for (let i = 0; i < rows; i += 1) {
    const [k0, k1] = [i / rows, (i + 1) / rows];
    brush.quad(on(k1, -1), on(k1, 0.1), on(k0, 0.1), on(k0, -1), white);
    brush.quad(on(k1, 0.1), on(k1, 1), on(k0, 1), on(k0, 0.1), shade);
  }
  // Crevasses: short curved slits, now on one side and then on the other.
  [[0.2, -0.6, 0.5], [0.34, 0, 0.9], [0.48, -0.9, 0.1], [0.6, -0.2, 0.75], [0.74, -0.75, 0.05], [0.84, 0.15, 0.9]].forEach(([k, from, to]) => {
    for (let j = 0; j < 4; j += 1) {
      const [u0, u1] = [j / 4, (j + 1) / 4];
      const bend = (u) => k + 0.06 * Math.sin(u * Math.PI);
      const thick = (u) => 0.004 + 0.022 * Math.sin(u * Math.PI);
      const [a0, a1] = [from + (to - from) * u0, from + (to - from) * u1];
      brush.quad(on(bend(u0), a0, 0.001), on(bend(u1), a1, 0.001), on(bend(u1), a1, thick(u1)), on(bend(u0), a0, thick(u0)), crack);
    }
  });
  const [face, deep] = [air('#8fd6d0'), air('#4f9f9c')];
  const n = 6;
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [on(1, (i / n) * 2 - 1), on(1, ((i + 1) / n) * 2 - 1)];
    const tone0 = i % 2 ? face.clone().multiplyScalar(0.9) : face;
    brush.quad([a[0], FOOT, z + 0.004], [b[0], FOOT, z + 0.004], [b[0], b[1], z + 0.004], [a[0], a[1], z + 0.004], deep, deep, tone0, tone0);
  }
}

/**
 * A pointed crystal of six sides, two of which the child sees: one in the light,
 * one in the shade, and a bright edge between them. `lean` moves its point aside.
 */
export function crystal(brush, tone, { x, z, base = 0, high, wide, lean = 0, haze }) {
  const air = (colour, more = 0) => mixed(colour, haze + more, tone.sky);
  const y = FOOT + base;
  const shoulder = y + high * 0.74;
  const dx = lean * high;
  const [l0, m0, r0] = [[x - wide / 2, y, z], [x, y, z], [x + wide / 2, y, z]];
  const [l1, m1, r1] = [[x - wide / 2 + dx * 0.74, shoulder, z], [x + dx * 0.74, shoulder + high * 0.05, z], [x + wide / 2 + dx * 0.74, shoulder, z]];
  const tip = [x + dx, y + high, z];
  const [light, dark] = [tone.gem, tone.gemShade];
  brush.quad(l0, m0, m1, l1, air(light, 0.25), air(light, 0.25), air(light), air(light));
  brush.quad(m0, r0, r1, m1, air(dark, 0.25), air(dark, 0.25), air(dark), air(dark));
  brush.tri(l1, m1, tip, air(tone.cap), air(tone.cap), air('#ffffff', 0.1));
  brush.tri(m1, r1, tip, air(light), air(dark), air(tone.cap));
  const edge = air('#d8f6ff', 0.1);
  brush.quad([x - 0.008, y, z + 0.001], [x + 0.008, y, z + 0.001], [m1[0] + 0.008, m1[1], z + 0.001], [m1[0] - 0.008, m1[1], z + 0.001], air(light), air(light), edge, edge);
}

/** A few crystals that grow from one place. [aside, height, width, lean] in parts of the tallest. */
const CLUSTER = [[-0.34, 0.34, 0.11, -0.3], [-0.2, 0.62, 0.17, -0.15], [0.34, 0.42, 0.12, 0.28], [0.19, 0.74, 0.18, 0.13], [0, 1, 0.24, 0.02]];

export function crystals(brush, tone, { x, z, high, haze, base = 0 }) {
  CLUSTER.forEach(([aside, tall, wide, lean], i) => {
    crystal(brush, tone, { x: x + aside * high, z: z + i * 0.002, base, high: high * tall, wide: wide * high, lean, haze });
  });
}

/** A small red flag on a pole, its foot at [x, height]: a triangle, to one side. */
export function flag(brush, tone, { x, z, height, side, haze }) {
  const y = FOOT + height;
  const [pole, cloth] = [mixed('#4a5a6e', haze, tone.sky), mixed('#ff4f62', haze, tone.sky)];
  brush.quad([x - 0.012, y - 0.02, z], [x + 0.012, y - 0.02, z], [x + 0.012, y + 0.26, z], [x - 0.012, y + 0.26, z], pole);
  brush.tri([x, y + 0.26, z + 0.001], [x + side * 0.17, y + 0.2, z + 0.001], [x, y + 0.14, z + 0.001], cloth);
}

/** A lit window or lamp on a hill. Its warm glow is soft (coast-sky.js). */
export function lamp(brush, { x, z, height }) {
  const y = FOOT + height;
  const [inner, outer] = [new Color('#fff6c0'), new Color('#ffd24a')];
  for (let i = 0; i < 8; i += 1) {
    const [a, b] = [(i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2];
    brush.tri([x, y, z], [x + Math.cos(a) * 0.045, y + Math.sin(a) * 0.045, z], [x + Math.cos(b) * 0.045, y + Math.sin(b) * 0.045, z], inner, outer, outer);
  }
}

/** Snow that drifted on a ledge of a crag: thick in the middle, ragged below. */
export function ledge(brush, tone, { x0, x1, height, z, haze, seed }) {
  const [top, under] = [mixed(tone.cap, haze, tone.sky), mixed(tone.cap, 0.55, tone.shade).lerp(new Color(tone.sky), haze)];
  const n = 6;
  const at = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const full = Math.sin(u * Math.PI) ** 0.5;
    const x = x0 + (x1 - x0) * u;
    const y = FOOT + height - 0.02;
    return [x, y + full * (0.05 + wave(i, seed) * 0.06), y - 0.01 - full * (0.01 + wave(i, seed + 3) * 0.07)];
  });
  for (let i = 0; i < n; i += 1) {
    const [[a, high0, low0], [b, high1, low1]] = [at[i], at[i + 1]];
    const [mid0, mid1] = [(high0 + low0) / 2, (high1 + low1) / 2];
    brush.quad([a, low0, z], [b, low1, z], [b, mid1, z], [a, mid0, z], under);
    brush.quad([a, mid0, z], [b, mid1, z], [b, high1, z], [a, high0, z], under, under, top, top);
  }
}

/** The track down a hill, from [x, height] to [x, height], as wide as a sledge. */
export function track(brush, tone, points, { z, haze }) {
  const colour = mixed(tone.shade, 0.25 + haze, tone.cap);
  for (let i = 0; i < points.length - 1; i += 1) {
    const [[x0, h0], [x1, h1]] = [points[i], points[i + 1]];
    const [w0, w1] = [0.015 + i * 0.008, 0.023 + i * 0.008];
    brush.quad([x0 - w0, FOOT + h0, z], [x0 + w0, FOOT + h0, z], [x1 + w1, FOOT + h1, z], [x1 - w1, FOOT + h1, z], colour);
  }
}
