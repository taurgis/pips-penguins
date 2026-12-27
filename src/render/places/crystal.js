/**
 * @file The ice grotto: a deep blue, still sea, floes with a cut edge and
 * crystals on their back corners, crags of dark ice far off, and
 * close by rocks with crystals that give light, drops that fall from above and
 * glints that come and go (crystal-shine.js).
 */

import { cyl } from '../engine/geo.js';
import { FAR } from './anchors.js';
import { smallFloe } from './kit.js';
import { livingPlace } from './living.js';
import { createShine, crystals, shineSteps } from './crystal-shine.js';

/** How long a flat piece of the edge is, and how deep the corners between two go in. */
const FACE = 0.46;
const CUT = 0.085;

/**
 * The cut edge of crystal ice: straight faces that turn sharply, of uneven
 * length. Nothing reaches further than the outline did.
 * @param {number[][]} outline @param {number} seed
 */
export function faceted(outline, seed) {
  const along = [0];
  for (let i = 1; i <= outline.length; i += 1) {
    const [a, b] = [outline[i - 1], outline[i % outline.length]];
    along.push(along[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = along[outline.length];
  // Battery saver brings a coarse outline and has few triangles to spend: longer faces there.
  const coarse = outline.length / total < 4;
  const faces = Math.max(2, Math.round(total / (coarse ? FACE * 1.9 : FACE) / 2) * 2);
  // Where the faces meet, and how far in: out, in, out, in all the way round.
  const corners = Array.from({ length: faces }, (_, n) => {
    const uneven = Math.sin(n * 12.9 + seed * 7.3);
    return {
      s: ((n + 0.28 * uneven) / faces) * total,
      off: n % 2 ? -CUT * (0.75 + 0.25 * Math.abs(uneven)) : -CUT * 0.12 * Math.abs(uneven),
    };
  });
  const offsetAt = (s) => {
    let n = 0;
    while (n < faces && corners[n].s <= s) n += 1;
    const a = corners[(n + faces - 1) % faces];
    const b = corners[n % faces];
    const span = (b.s - a.s + total) % total || total;
    return a.off + ((b.off - a.off) * ((s - a.s + total) % total)) / span;
  };
  // The points of the outline (on the coarse one only those half way round a
  // corner), and one exactly where two faces meet.
  const kept = along.slice(0, -1).filter((_, i) => !coarse || Math.min(Math.abs(outline[i][2]), Math.abs(outline[i][3])) > 0.3);
  const stops = [...kept, ...corners.map(({ s }) => (s + total) % total)].sort((a, b) => a - b);
  const points = [];
  let edge = 0;
  stops.forEach((s, i) => {
    if (i && s - stops[i - 1] < 0.02) return;
    while (along[edge + 1] < s) edge += 1;
    const [a, b] = [outline[edge], outline[(edge + 1) % outline.length]];
    const k = (s - along[edge]) / (along[edge + 1] - along[edge] || 1);
    const [x, z, nx, nz] = a.map((value, j) => value + (b[j] - value) * k);
    const off = offsetAt(s);
    points.push([x + nx * off, z + nz * off, nx, nz]);
  });
  return points;
}

export const ICE = {
  glow: 1.14,
  top: '#e9f6ff',
  rim: '#aef2ff',
  wall: '#3fa6e8',
  foot: '#27397f',
  middle: '#95bbef',
  spot: '#bfdaf7',
  spotMiddle: '#719fe0',
  line: '#3b7acb',
  round: { out: 0.45, in: 0.22 },
  edge: faceted,
  shine: { under: '#4fc8f4', water: '#2a66b4', strength: 0.55 },
};

const ROCK = { dark: '#1b2c66', light: '#3d5fae' };

/**
 * Crags of dark ice, tall ones and short ones, with crystals at their foot and
 * an icicle or two down one side. Never a ledge with a row of icicles: that
 * reads as a face with teeth.
 */
function pillar(d, rnd, size, tall) {
  const wide = size * 0.4;
  const high = size * tall;
  const sides = d.level ? 6 : 5;
  const crag = (x, z, r, h, turn) => [
    cyl({ c: [0, h * 0.3, 0], r, top: r * 0.62, len: h * 0.6, sides }, ROCK),
    cyl({ c: [0, h * 0.8, 0], r: r * 0.62, top: 0.02, len: h * 0.4, sides }, ROCK),
  ].map((g) => g.rotateY(turn).translate(x, 0, z));
  const side = rnd() > 0.5 ? 1 : -1;
  const parts = [
    ...crag(0, -wide * 0.2, wide * 0.78, high * (1.15 + 0.4 * rnd()), rnd()),
    ...crag(wide * 0.8, wide * 0.1, wide * 0.5, high * (0.55 + 0.3 * rnd()), rnd()),
    ...crag(-wide * 0.75, wide * 0.25, wide * 0.42, high * (0.4 + 0.3 * rnd()), rnd()),
  ];
  // Each icicle from another height: [off the middle, how high it hangs, how long].
  [[0.5, 0.72, 0.2], [0.72, 0.42, 0.12]].forEach(([at, from, long]) => {
    parts.push(cyl({
      c: [side * wide * at, high * from - (size * long) / 2, wide * 0.5],
      r: 0.006, top: size * 0.028, len: size * long, sides: 5,
    }, '#a9e6ff'));
  });
  parts.push(...crystals(d, rnd, -side * wide * 0.45, 0.35, wide * 0.72, size * 0.42));
  parts.push(...crystals(d, rnd, side * wide * 1.0, 0.3, wide * 0.55, size * 0.22));
  return parts;
}

/**
 * The walls of the grotto: [x, z, size, height as a part of the size]. Two pillars
 * are built in each step.
 */
const WALLS = [
  [-5.4, FAR.back - 1.6, 2.6, 1.0], [-2.6, FAR.back - 3, 3.2, 1.15], [0.6, FAR.back - 3.6, 2.4, 0.8], [3.4, FAR.back - 2.6, 3.4, 1.05],
  [6.4, FAR.back - 1.2, 2.8, 0.9], [-FAR.x - 1.4, -4.4, 2.8, 1.1], [-FAR.x - 2.4, -0.4, 2.4, 0.9], [FAR.x + 1.8, -2.8, 3.0, 1.15],
  [FAR.x + 1.4, 2.2, 2.2, 0.8], [-FAR.x - 1.6, 4.6, 2.2, 0.75], [FAR.x + 2.2, 6.2, 2.4, 0.85], [-FAR.x - 2.8, 9, 2.6, 0.9],
];
const walls = (first) => (d, rnd) => WALLS.slice(first, first + 2)
  .map(([x, z, size, tall]) => pillar(d, rnd, size, tall).map((g) => g.translate(x, -0.45, z)));

export default livingPlace({
  name: 'crystal',
  mist: { lift: -0.35, strength: 0.35, grey: 0.2 },
  sea: {
    deep: 0x13286a, shallow: 0x2f64a8, light: 0x86ecff, wave: 0.55,
  },
  light: { from: [-5, 12, 6], sun: '#e6efff', sky: '#d6e6ff', ground: '#4244a0' },
  ice: ICE,
  far: [walls(0), walls(2), walls(4), walls(6), walls(8), walls(10)],
  drift: {
    // Small floes of the same cut ice, each with a crystal.
    at: [
      ['left', 0.62, 0.9], ['left', -0.7, 0.8], ['right', -0.66, 0.9], ['right', 0.74, 0.8],
      ['front', 0.86, 0.7], ['front', -0.82, 0.8],
    ],
    shape: (d, rnd, size) => [
      ...smallFloe(ICE, size, rnd() * 9),
      ...crystals(d, rnd, size * 0.05, 0.12, -size * 0.05, size * 0.5),
    ],
  },
}, {
  corner: (d, side, x, z) => [
    cyl({ c: [x, 0.012, z], r: 0.1, top: 0.07, len: 0.03, sides: d.sides }, '#5a86d6'),
    ...crystals(d, null, x, 0, z, 0.46, side),
  ],
  near: createShine,
  prepare: shineSteps,
});
