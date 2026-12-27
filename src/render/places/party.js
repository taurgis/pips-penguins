/**
 * @file The penguin party: an evening-red sea, warm light, garlands and small
 * lamps round the ice, behind Pip and between the floes, and friends that look
 * on from floes of their own.
 */

import { TorusGeometry } from 'three';
import {
  blob, cyl, DETAIL, paint, slab,
} from '../engine/geo.js';
import { FAR } from './anchors.js';
import { penguin, seaElephant } from './friends.js';
import { smallFloe } from './kit.js';
import {
  alongRim, bob, createStirredPlace, placeOf, stamp, tag,
} from './moving.js';
import { iceberg } from './icebergs.js';

/** A low evening sun from the front, warm but light enough that the hats keep their colours. */
export const LIGHT = { from: [-6, 12, 5], sun: '#ffd2a8', sky: '#ffe6df', ground: '#7a5f9e' };

export const ICE = {
  glow: 1.2,
  top: '#fff4ef',
  rim: '#ffffff',
  wall: '#c99bd0',
  foot: '#6d4d86',
  middle: '#dcb9da',
  spot: '#eed6e4',
  spotMiddle: '#b589bd',
  line: '#96639f',
  /** Very round, like the icing of a cake. */
  round: { out: 0.55, in: 0.3 },
  edge: (outline) => outline,
  shine: { under: '#ffbdb4', water: '#c98aa0', strength: 0.62 },
};

const BERG = { light: '#fff0ea', shade: '#9c6f9e', foot: '#f29aac', shine: ICE.shine };
/** Turned up beyond white, so that they shine in the evening. */
const BULBS = [[2, 0.25, 0.3], [2, 1.25, 0.1], [0.25, 1.5, 0.45], [0.3, 0.9, 2]];
const FLAGS = ['#ff4f62', '#ffc62e', '#2a9be6', '#3fae5c'];
const POLE = '#6b4a63';

const lit = (n) => (px, py, pz, nx, ny, nz, out) => out.setRGB(...BULBS[n % BULBS.length]);

/** A lamp the size of a pea, one unit wide, ready to be stamped. */
const peas = new Map();
function pea(n, seg) {
  const key = `${n % BULBS.length} ${seg}`;
  let made = peas.get(key);
  if (!made) peas.set(key, made = blob({ c: [0, 0, 0], r: [1, 1, 1], seg }, lit(n)));
  return made;
}

/** Lamps at [x, y, z, size], each colour in its turn from `first` on: one shape for each colour. */
function bulbs(at, seg, first = 0) {
  return BULBS.map((_, c) => at.filter((__, n) => (n + first) % BULBS.length === c))
    .map((list, c) => (list.length ? stamp(pea(c, seg), list) : null))
    .filter(Boolean);
}

/** Small lamps strung round the edge of a floe, under its top. */
function lamps(floe, preset) {
  const spacing = preset === 'saver' ? 0.85 : 0.42;
  const at = alongRim(floe, spacing).map(([x, z, nx, nz]) => [x - nx * 0.06, -0.045, z - nz * 0.06, 0.072]);
  return bulbs(at, preset === 'saver' ? [4, 2] : [5, 3]);
}

/** Two posts with a string that hangs through between them, with flags and lamps in turn. */
function garland(from, to, y, sag, count, d) {
  const at = (k) => [
    from[0] + (to[0] - from[0]) * k, y - sag * 4 * k * (1 - k), from[1] + (to[1] - from[1]) * k,
  ];
  const parts = [from, to].map(([x, z]) => cyl({ c: [x, (y + 0.05) / 2, z], r: 0.032, len: y + 0.05, sides: 5 }, POLE));
  const lights = [from, to].map(([x, z]) => [x, y + 0.08, z, 0.055]);
  const flags = FLAGS.map(() => []);
  const turn = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
  const step = Math.hypot(to[0] - from[0], to[1] - from[1]) / count;
  for (let i = 0; i < count; i += 1) {
    const [a, b] = [at(i / count), at((i + 1) / count)];
    const [x, , z] = at((i + 0.5) / count);
    const tilt = Math.atan2(b[1] - a[1], step);
    const mid = (a[1] + b[1]) / 2;
    parts.push(slab({
      c: [x, mid, z], size: [Math.hypot(step, b[1] - a[1]) * 1.04, 0.018, 0.018], rot: [0, turn, tilt],
    }, POLE));
    if (i % 2) lights.push([x, mid - 0.05, z, 0.05]);
    else flags[(i >> 1) % FLAGS.length].push([x, mid, z]);
  }
  flags.forEach((list, n) => {
    if (!list.length) return;
    // A cone of three sides, pressed flat: a pennant.
    const flag = cyl({ c: [0, -0.09, 0], r: 0.004, top: 0.085, len: 0.17, sides: 3 }, FLAGS[n]);
    flag.scale(1, 1, 0.22).rotateY(turn);
    parts.push(stamp(flag, list));
    flag.dispose();
  });
  return [...parts, ...bulbs(lights, d.tiny)];
}

/** A garland on each of Pip's floes, behind him. */
function pipGarlands(plan, preset) {
  const [halfX, halfZ] = plan.seat;
  return Object.values(plan.seats).flatMap(([x, z]) => {
    // At the very edge and above his back: Pip and his tail reach nearly that far.
    const back = z - halfZ + 0.03;
    return tag(garland([x - halfX + 0.08, back], [x + halfX - 0.08, back], 1.1, 0.1, 8, DETAIL[preset]))
      .map((shape) => bob(shape, -1));
  });
}

const FEET = 0.14;
const COUNT = 7;

/** A friend on a floe of its own. */
const onFloe = (size, make) => (d) => [...tag(smallFloe(ICE, size, size * 13)), ...make(d)];
const bird = (kind, turn, size = 0.95) => onFloe(size, (d) => penguin(kind, d, FEET, turn, COUNT));

/**
 * Where the friends look on from. `out` is half the depth or width of their floe,
 * `turn` how far they turn towards the middle, `with` whom they bob as one.
 */
const THINGS = [
  { side: 'back', along: -0.66, out: 0.5, turn: 0.25, with: 20, make: bird('emperor', 0) },
  { side: 'back', along: 0, out: 0.5, with: 20, make: bird('adelie', 4) },
  { side: 'back', along: 0.7, out: 0.75, turn: -0.5, with: 20, make: onFloe(1.6, (d) => seaElephant(d, FEET, 2, COUNT)) },
  { side: 'left', along: -0.3, out: 0.45, turn: 0.75, make: bird('gentoo', 1, 0.8) },
  { side: 'right', along: -0.3, out: 0.45, turn: -0.75, make: bird('rockhopper', 3, 0.8) },
  { side: 'left', along: 0.55, out: 0.45, turn: 0.95, make: bird('adelie', 6, 0.8) },
  { side: 'right', along: 0.55, out: 0.45, turn: -0.95, make: bird('gentoo', 5, 0.8) },
];

/** The long garland behind the friends at the back, from the first floe to the third. */
function longGarland(box, plan, preset) {
  const [ax, az] = placeOf(THINGS[0], box);
  const [bx, bz] = placeOf(THINGS[2], box);
  const count = preset === 'saver' ? 12 : 20;
  return tag(garland([ax - 0.4, az - 0.22], [bx + 0.65, bz - 0.3], 1.05, 0.22, count, DETAIL[preset]))
    .map((shape) => bob(shape.translate(0, plan.water + FEET - 0.05, 0), THINGS[0].with));
}

/** A ring of lamps that floats on the sea, for the corners in front. */
function ringOfLamps(box, plan, preset) {
  return [-0.85, 0.85].flatMap((along, n) => {
    const [x, z] = placeOf({ side: 'front', along, out: 0.45 }, box);
    const ring = new TorusGeometry(0.3, 0.05, 4, preset === 'saver' ? 8 : 14);
    ring.deleteAttribute('uv');
    ring.rotateX(Math.PI / 2).translate(x, plan.water + 0.04, z);
    const lights = bulbs([0, 1, 2, 3, 4, 5].map((i) => (
      [x + Math.cos(i) * 0.3, plan.water + 0.12, z + Math.sin(i) * 0.3, 0.06])), DETAIL[preset].tiny, n);
    return tag([paint(ring, '#fff4ef'), ...lights]).map((shape) => bob(shape, 30 + n));
  });
}

/** Icebergs far off in the evening light: [x, z, size, a table].
 * @type {[number, number, number, boolean?][]} */
const BERGS = [
  [-4.4, FAR.back - 2.8, 2.6, true], [4.2, FAR.back - 2.4, 2.3], [-FAR.x - 1.3, -5, 2.2], [FAR.x + 1.5, -3.6, 2.5, true],
  [-FAR.x - 2.8, 2.4, 2.1], [FAR.x + 2.4, 3, 1.9], [-FAR.x - 1.4, FAR.front + 1, 1.6, true], [FAR.x + 1.8, FAR.front, 1.7],
];
const bergs = (first) => (d, rnd) => BERGS.slice(first, first + 2)
  .flatMap(([x, z, size, table]) => iceberg(rnd, size, BERG, { table }).map((g) => g.translate(x, -0.35, z)));

export default createStirredPlace({
  name: 'party',
  mist: { lift: -0.3, strength: 0.3, grey: 0.2 },
  sea: { deep: 0x5a3f74, shallow: 0xc97f88, light: 0xffc98e },
  light: LIGHT,
  ice: ICE,
  far: [bergs(0), bergs(2), bergs(4), bergs(6)],
}, {
  things: THINGS,
  rim: lamps,
  more: (box, plan, preset) => [
    ...longGarland(box, plan, preset), ...ringOfLamps(box, plan, preset), ...pipGarlands(plan, preset),
  ],
}, DETAIL);
