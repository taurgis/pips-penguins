/**
 * @file The whale bay: blue-green water in the morning mist, ice with a
 * wave-washed, scalloped edge, bits of broken ice that bob by, dark rocks with
 * snow far off, and a humpback that comes up and blows (bay-whale.js).
 */

import { Color } from 'three';
import { blob } from '../engine/geo.js';
import { FAR } from './anchors.js';
import { whaleSteps } from './bay-whale-shape.js';
import { createWhale } from './bay-whale.js';
import { createHaze, hazeMaterials } from './haze.js';
import { createPlace } from './kit.js';
import { shelf, SHINE_LIFT } from './icebergs.js';
import { iceSlab, rectOutline, wobble } from './shapes.js';

const SEA = { deep: 0x17606e, shallow: 0x66b5ae, light: 0xeafff6, wave: 0.7 };
const LIGHT = { from: [-7, 10, 5], sun: '#ffe9cc', sky: '#e8fff6', ground: '#4f8f93' };

/** A scallop: round bites of about this width, this deep into the ice. */
const BITE = { wide: 0.62, deep: 0.075 };
/** The middle column keeps a straight edge: its mark reaches all the way to it. */
const STRAIGHT = 0.55;

/**
 * Round scallops as a wave leaves them, only inwards: the ice never reaches
 * further out than its spots and the wobble (anchors.js).
 * @param {number[][]} outline @param {number} seed
 */
export function scallops(outline, seed) {
  // Coarse outlines (Battery saver) stay as they are; others get points in between.
  const fine = [];
  outline.forEach((point, i) => {
    const next = outline[(i + 1) % outline.length];
    fine.push(point);
    const span = Math.hypot(next[0] - point[0], next[1] - point[1]);
    if (span > 0.2 && span < 0.45) fine.push(point.map((v, k) => (v + next[k]) / 2));
  });
  const middle = fine.reduce((sum, [x]) => sum + x, 0) / fine.length;
  let along = 0;
  const bitten = fine.map((point, i) => {
    const [x, z, nx, nz] = point;
    const last = fine[(i + fine.length - 1) % fine.length];
    if (i) along += Math.hypot(x - last[0], z - last[1]);
    const clear = Math.min(1, Math.max(0, (Math.abs(x - middle) - STRAIGHT) * 4));
    const off = BITE.deep * clear * (1 - Math.abs(Math.sin((along / BITE.wide) * Math.PI + seed)));
    return [x - nx * off, z - nz * off, nx, nz];
  });
  return wobble(bitten, seed, 0.012);
}

export const ICE = {
  glow: 1.2,
  top: '#eefbf6',
  rim: '#d2fbf0',
  wall: '#5cbcb0',
  foot: '#1d6a72',
  middle: '#9ad3c8',
  spot: '#bde5dc',
  spotMiddle: '#69b2a7',
  line: '#2f8a80',
  round: { out: 0.5, in: 0.24 },
  edge: scallops,
  shine: { under: '#9fe8d8', water: '#4fa8a4', strength: 0.55 },
};

const ROCK = { dark: '#1f4b55', light: '#5f8f92' };

/** A dark rock with snow on top, standing in the sea. */
function rock(d, rnd, size) {
  const jag = (v, u) => {
    v.multiplyScalar(1 + 0.16 * Math.sin(u.x * 6 + size) * Math.sin(u.z * 5 + u.y * 3));
    v.y *= 1 + 0.55 * Math.max(0, u.y) ** 3;
  };
  const snow = (x, y, z, nx, ny, nz, out) => {
    const white = y > size * 0.52 + Math.sin(x * 4 + z * 3) * 0.12 * size && ny > 0.2;
    out.set(white ? '#f2fbfa' : ROCK.dark);
    if (!white) out.lerp(new Color(ROCK.light), Math.max(0, ny) * 0.6);
  };
  const lump = (dx, dz, r, high) => blob({
    c: [dx * size, 0, dz * size], r: [r * size, high * size, r * size * 0.75], seg: d.mid, shape: jag, rot: [0, rnd() * 3, 0],
  }, snow);
  return [lump(0, 0, 0.7, 0.85), lump(0.55, 0.2, 0.45, 0.45), lump(-0.5, 0.15, 0.38, 0.35)];
}

/** Rocks far off, two built in each step: [x, z, size]. */
const ROCKS = [
  [-4.4, FAR.back - 3.4, 2.6], [3.6, FAR.back - 4, 3], [-FAR.x - 1.8, -5.4, 2.8], [FAR.x + 1.4, -4.2, 2],
  [-FAR.x - 2.8, 1.8, 2], [FAR.x + 3, 2.4, 2.4], [-FAR.x - 1.6, FAR.front + 1.2, 1.4], [FAR.x + 2.2, FAR.front + 0.6, 1.3],
];
const rocks = (first) => (d, rnd) => ROCKS.slice(first, first + 2)
  .map(([x, z, size]) => rock(d, rnd, size).map((g) => g.translate(x, -0.4, z)));

/** A few small bits of broken ice together: a little more or less than `size` across. */
function brash(rnd, size) {
  const bits = [[-0.3, -0.08, 0.5], [0.3, 0.12, 0.36], [0.12, -0.34, 0.24]];
  return bits.flatMap(([x, z, r], n) => {
    const outline = wobble(rectOutline(x * size, z * size, r * size * 0.55, r * size * 0.42, {
      out: r * size * 0.35, step: 9, arc: 2,
    }), rnd() * 9 + n, size * 0.035);
    const slab = iceSlab(outline, ICE, 0.5).map((g) => g.translate(0, 0.05 + r * 0.14, 0));
    return [...slab, shelf(outline, ICE.shine, SHINE_LIFT)];
  });
}

const place = createPlace({
  name: 'bay',
  mist: { lift: 0.2, strength: 0.3, grey: 0.15 },
  sea: SEA,
  light: LIGHT,
  ice: ICE,
  far: [rocks(0), rocks(2), rocks(4), rocks(6)],
  drift: {
    // Behind the floe only far to the sides: that is where the whale comes up.
    at: [
      ['left', 0.62, 1], ['right', -0.66, 1.1], ['right', 0.72, 0.9], ['left', -0.7, 0.8],
      ['back', -1.35, 0.9], ['back', 1.3, 1], ['front', 0.9, 0.8], ['front', -0.95, 0.9],
    ],
    shape: (d, rnd, size) => brash(rnd, size),
  },
});

/* --------------------------------------------------------------------- mist */

const mistPaint = hazeMaterials(SEA, 0);
const MIST = new Color('#e6f6f0');

/**
 * Low banks of morning mist on the sea, in patches, behind the floe and far in
 * front. They lie flat on the water, so nothing of them comes before a hat.
 */
function mistOf(plan) {
  const [halfX, halfZ] = plan.half;
  const wide = halfX + 9;
  /** @returns {import('./haze.js').Band} */
  const bank = (z, half, most, phase, wave) => ({
    from: -wide,
    to: wide,
    phase,
    z: (x) => z + wave * Math.sin(x * 0.45 + phase),
    half: (x) => half * (0.75 + 0.25 * Math.sin(x * 1.3 + phase * 2)),
    tone: (x, side) => {
      const patch = Math.max(0, Math.sin(x * 0.85 + phase) * 0.65 + Math.sin(x * 1.9 + phase * 3) * 0.35 + 0.35);
      return [MIST.r, MIST.g, MIST.b, Math.min(1, patch) * most * (1 - 0.35 * Math.abs(side))];
    },
  });
  return [
    bank(-halfZ - 1.1, 0.55, 0.42, 0.6, 0.25),
    bank(-halfZ - 2.7, 0.85, 0.5, 2.9, 0.35),
    bank(-halfZ - 5.2, 1.5, 0.7, 4.4, 0.4),
    bank(halfZ + 3.6, 0.7, 0.28, 1.7, 0.3),
  ];
}

/** @type {import('../../contracts.js').Place} */
export default {
  ...place,
  *steps(preset) {
    yield* place.steps(preset);
    yield* whaleSteps(preset);
  },
  front(level, plan, preset) {
    const made = place.front(level, plan, preset);
    // Mist is see-through, so Battery saver goes without (docs/architecture.md section 5).
    if (preset !== 'saver') made.object.add(createHaze(mistOf(plan), mistPaint, plan.water, preset));
    made.object.add(createWhale(plan, preset));
    return made;
  },
};
