/**
 * @file The snow slide: a pale sea under a bright white sky, floes with a rim of
 * heaped snow and a little red flag on their back corners, snowy hills with
 * flags far off, and close by the hill where penguins toboggan (slide-hill.js).
 */

import { blob, cyl } from '../engine/geo.js';
import { FAR } from './anchors.js';
import { smallFloe } from './kit.js';
import { livingPlace } from './living.js';
import { createHill, flag, prepareHill } from './slide-hill.js';

/** How deep the dips between two heaps of snow go, and how wide a heap is. */
const DIP = 0.075;
const HEAP = 0.56;

/**
 * The rim of heaped snow: round bumps with a sharp dip between two. The bumps
 * reach as far as the outline did, so the ice stays inside its plan.
 * @param {number[][]} outline @param {number} seed
 */
export function heaped(outline, seed) {
  const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const round = outline.reduce((sum, a, i) => sum + length(a, outline[(i + 1) % outline.length]), 0);
  // Battery saver brings a coarse outline and has few triangles to spend.
  const longest = outline.length / round < 4 ? Infinity : 0.18;
  // Long straight pieces get a point in the middle, or a bump has no shape.
  const fine = [];
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    fine.push(a);
    if (length(a, b) > longest) fine.push(a.map((value, k) => (value + b[k]) / 2));
  });
  const along = [0];
  for (let i = 1; i <= fine.length; i += 1) {
    const [a, b] = [fine[i - 1], fine[i % fine.length]];
    along.push(along[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = along[fine.length];
  const turn = (Math.PI * Math.max(1, Math.round(total / HEAP))) / total;
  return fine.map(([x, z, nx, nz], i) => {
    const off = -DIP * (1 - Math.abs(Math.sin(along[i] * turn + seed)));
    return [x + nx * off, z + nz * off, nx, nz];
  });
}

export const ICE = {
  glow: 1.22,
  top: '#f8fbff',
  rim: '#ffffff',
  wall: '#cbdff3',
  foot: '#6a93c6',
  middle: '#a6c6ea',
  spot: '#cbdff5',
  spotMiddle: '#83acde',
  line: '#4f8fd0',
  round: { out: 0.45, in: 0.22 },
  edge: heaped,
};

/** A heap of snow, `size` wide, its foot at [x, 0, z]. */
function heap(d, x, z, size, high = 0.34) {
  const shade = { dark: '#b4d2ee', light: '#ffffff' };
  return [
    blob({ c: [x, 0.02, z], r: [size * 0.5, size * high, size * 0.4], seg: d.mid }, shade),
    blob({ c: [x + size * 0.34, 0, z + size * 0.12], r: [size * 0.3, size * high * 0.55, size * 0.26], seg: d.small }, shade),
  ];
}

/**
 * Far snow hills, each with a row of flags down its front: [x, z, size].
 * One is built in each step.
 */
const HILLS = [
  [-4.4, FAR.back - 3, 4.6], [3.8, FAR.back - 3.4, 5.2], [-FAR.x - 2.6, -3.4, 4.2],
  [FAR.x + 2.4, -2.6, 4.6], [-FAR.x - 2.4, 4.6, 3.6], [FAR.x + 2.8, 5.2, 3.8],
];
/** How high the top of a far hill stands, as a part of its size, and how far under the sea its foot. */
const PEAK = 0.34;
const SUNK = 0.35;
const snowHill = ([x, z, size]) => (d) => {
  // Three flags down the front, a slalom.
  const flags = [[-0.06, 0.08], [0.13, 0.2], [-0.02, 0.31]].flatMap(([sx, sz], k) => {
    const k2 = (sx / 0.5) ** 2 + (sz / 0.4) ** 2;
    const y = size * PEAK * Math.sqrt(Math.max(0, 1 - k2)) - SUNK;
    return flag(x + sx * size, y - 0.04, z + sz * size, k % 2 ? -1 : 1, 1.6);
  });
  const shade = { dark: '#9fc0e6', light: '#ffffff' };
  return [
    blob({ c: [x, -SUNK, z], r: [size * 0.5, size * PEAK, size * 0.4], seg: d.big }, shade),
    blob({ c: [x + size * 0.36, -SUNK, z + size * 0.06], r: [size * 0.3, size * 0.2, size * 0.28], seg: d.mid }, shade),
    ...flags,
  ];
};

export default livingPlace({
  name: 'slide',
  sea: { deep: 0x4a93c6, shallow: 0xa9dcf0, light: 0xffffff },
  light: { from: [-7, 12, 5], sun: '#fff8ee', sky: '#ffffff', ground: '#8fa6da' },
  ice: ICE,
  far: HILLS.map(snowHill),
  drift: {
    // Behind, only on the left: the hill takes the right.
    at: [
      ['left', 0.72, 1.1], ['left', -0.75, 0.9], ['right', 0.55, 1.0], ['right', -0.82, 1.1],
      ['back', -0.55, 1.1], ['back', -0.95, 0.9, true], ['front', 0.82, 0.8], ['front', -0.85, 0.9],
    ],
    shape: (d, rnd, size, tall) => [
      ...smallFloe(ICE, size, rnd() * 9),
      ...heap(d, -size * 0.1, -size * 0.06, size * (tall ? 0.9 : 0.6), tall ? 0.55 : 0.4).map((g) => g.translate(0, 0.12, 0)),
      ...flag(size * 0.3, 0.12, size * 0.08, rnd() > 0.5 ? 1 : -1, tall ? 1.3 : 1),
    ],
  },
}, {
  corner: (d, side, x, z) => [
    ...(d.level ? [cyl({ c: [x, 0.012, z], r: 0.085, top: 0.06, len: 0.03, sides: d.sides }, '#b4d2ee')] : []),
    ...flag(x, 0, z, side, 1.05, d),
  ],
  near: createHill,
  prepare: prepareHill,
});
