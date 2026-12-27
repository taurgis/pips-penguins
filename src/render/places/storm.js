/**
 * @file The snowstorm: a grey-blue sea with fast strokes of wind, craggy ice
 * with icicles under its edge, warm lanterns that swing on little floes, and
 * flakes that fall behind and beside the floe, never in front of a hat.
 */

import { ConeGeometry, OctahedronGeometry } from 'three';
import {
  blob, cyl, DETAIL, paint, slab,
} from '../engine/geo.js';
import { FAR } from './anchors.js';
import { smallFloe } from './kit.js';
import {
  alongRim, bob, createStirredPlace, FALL, MOVE, stamp, tag,
} from './moving.js';
import { iceberg } from './icebergs.js';
import { disc, random } from './shapes.js';

/** Flat grey light from high up: the ice stays bright and the hats keep their colours. */
export const LIGHT = { from: [-4, 13, 5], sun: '#eef3ff', sky: '#e8f0fa', ground: '#617896' };

/** How far a crag bites into the edge. */
const CRAG = 0.05;

export const ICE = {
  glow: 1.16,
  top: '#e9f1f9',
  rim: '#ffffff',
  wall: '#6489ad',
  foot: '#35526e',
  middle: '#9ab6d1',
  spot: '#c4d7e8',
  spotMiddle: '#7699ba',
  line: '#47708f',
  round: { out: 0.2, in: 0.08 },
  /** Sharp bites inwards, so that the ice never reaches further than the plan says. */
  edge: (outline, seed) => outline.map(([x, z, nx, nz], i) => {
    const bite = i % 2 ? CRAG * (0.55 + 0.45 * Math.sin(i * 2.3 + seed)) : 0;
    return [x - nx * bite, z - nz * bite, nx, nz];
  }),
  shine: { under: '#8fc0cf', water: '#6f91aa', strength: 0.75 },
};

const BERG = { light: '#f6faff', shade: '#5f86ab', foot: '#6fa6bd', shine: ICE.shine };

/**
 * A lamp on a crooked post, standing at [x, z] on a floe whose top is 0.14 high.
 * Its glass swings in the wind. `s` is how large it is, `light` how far its light
 * on the snow reaches.
 */
function lantern(d, x, z, phase, s = 1, light = 1) {
  const at = (dx, y) => [x + dx * s, 0.14 + y * s, z];
  const size = (w, h, deep) => [w * s, h * s, deep * s];
  const hook = at(0.2, 0.98);
  const post = [
    slab({ c: at(0, 0.5), size: size(0.07, 1.04, 0.07) }, '#33404c'),
    slab({ c: at(0.1, 1), size: size(0.28, 0.055, 0.055) }, '#33404c'),
    blob({ c: at(0, 0.02), r: size(0.19, 0.1, 0.19), seg: d.small }, '#f4f8fd'),
  ];
  const glass = [
    slab({ c: at(0.2, 0.93), size: size(0.025, 0.1, 0.025) }, '#33404c'),
    cyl({ c: at(0.2, 0.86), r: 0.11 * s, top: 0.03 * s, len: 0.09 * s, sides: d.sides }, '#41546a'),
    // Turned up far beyond white, so that it glows in the grey.
    cyl({ c: at(0.2, 0.66), r: 0.135 * s, top: 0.175 * s, len: 0.31 * s, sides: d.sides }, (px, py, pz, nx, ny, nz, out) => out.setRGB(1.9, 1.1, 0.12)),
    cyl({ c: at(0.2, 0.49), r: 0.145 * s, len: 0.04 * s, sides: d.sides }, '#41546a'),
  ];
  return [
    ...tag(post),
    ...tag(glass, { kind: MOVE.swing, pivot: hook, axis: [0, 0, 1], amp: 0.2, phase }),
    // The warm light it throws on the snow below.
    ...tag([
      disc(x + 0.18 * s * light, z + 0.08 * s * light, 0.34 * s * light, 0.27 * s * light, '#ffe0a0', 0.146, d.sides + 6),
      disc(x + 0.19 * s * light, z + 0.09 * s * light, 0.18 * s * light, 0.14 * s * light, '#ffd06a', 0.149, d.sides + 4),
    ]),
  ];
}

/**
 * A lamp on each of Pip's floes, on the outer side and clear of his tail, which
 * lies behind him to the right: back left on the left, front right on the right.
 */
function pipLamps(plan, preset) {
  const [halfX, halfZ] = plan.seat;
  return Object.entries(plan.seats).flatMap(([side, [x, z]]) => {
    const [lampX, lampZ] = side === 'right' ? [x + halfX - 0.3, z + halfZ - 0.2] : [x - halfX + 0.14, z - halfZ + 0.1];
    // The top of Pip's floe is at 0, not 0.14 above the sea.
    return lantern(DETAIL[preset], lampX, lampZ, x, 0.72, 0.45)
      .map((shape) => bob(shape.translate(0, -0.14, 0), -1));
  });
}

/** A small floe with a lamp, or with two. */
const lampFloe = (size, posts) => (d) => [
  ...tag(smallFloe(ICE, size, size * 7)),
  ...posts.flatMap(([x, z], n) => lantern(d, x, z, size * 3 + n * 2, 1.15)),
];

/** A floe with a drift of snow on it. */
const heap = (size) => (d) => tag([
  ...smallFloe(ICE, size, size * 11),
  blob({ c: [-0.1 * size, 0.14, -0.05], r: [0.32 * size, 0.2 * size, 0.24 * size], seg: d.mid }, '#f7fbff'),
  blob({ c: [0.18 * size, 0.14, 0.08], r: [0.2 * size, 0.12 * size, 0.16 * size], seg: d.small }, '#ffffff'),
]);

/** What floats round a level. `out`: half of its width, so that it stays outside the swimmers' room. */
const THINGS = [
  { side: 'back', along: -0.62, out: 0.5, make: lampFloe(1, [[-0.1, 0]]) },
  { side: 'back', along: 0.6, out: 0.55, make: lampFloe(1.15, [[0.1, -0.05]]) },
  { side: 'back', along: 0.02, out: 0.85, make: heap(0.9) },
  { side: 'left', along: -0.5, out: 0.45, make: lampFloe(0.8, [[-0.08, 0]]) },
  { side: 'right', along: -0.2, out: 0.45, make: lampFloe(0.8, [[-0.1, 0]]) },
  { side: 'left', along: 0.42, out: 0.55, make: heap(1) },
  { side: 'right', along: 0.7, out: 0.55, make: heap(0.9) },
  { side: 'front', along: 0.82, out: 0.45, make: lampFloe(0.8, [[0, 0]]) },
];

/** How many flakes each quality lets fall. */
const FLAKES = { high: 260, balanced: 170, saver: 90 };
/** How far out from the room of the swimmers flakes still fall. */
const REACH = { x: 3, z: 3.4 };

/**
 * Flakes over the sea behind the room of the swimmers and beside it, never over
 * it or over the floe: seen from where the camera is, no flake can cover a hat.
 */
function flakes(box, plan, preset) {
  const rnd = random(47);
  const count = FLAKES[preset];
  const at = [];
  const falls = [];
  for (let i = 0; i < count; i += 1) {
    let x;
    let z;
    if (i % 5 < 3) {
      x = box.minX - REACH.x + rnd() * (box.maxX - box.minX + REACH.x * 2);
      z = box.minZ - 0.15 - rnd() * REACH.z;
    } else {
      x = (i % 2 ? 1 : -1) * (box.maxX + 0.15 + rnd() * REACH.x);
      z = box.minZ + rnd() * (plan.half[1] - box.minZ);
    }
    at.push([x, plan.water + 0.06, z, 0.026 + rnd() * 0.032]);
    falls.push([0.3 + rnd() * 0.3, rnd() * FALL]);
  }
  const shape = new OctahedronGeometry(1);
  shape.deleteAttribute('uv');
  paint(shape, (px, py, pz, nx, ny, nz, out) => out.setRGB(1.25, 1.3, 1.4));
  bob(tag([shape], { kind: MOVE.fall })[0], -1);
  const all = stamp(shape, at);
  // Each falls at its own speed, from its own height, and turns about its own middle.
  const move = all.attributes.move;
  const lever = all.attributes.lever.array;
  const each = shape.attributes.position.count;
  falls.forEach(([speed, from], n) => {
    for (let i = n * each; i < (n + 1) * each; i += 1) {
      move.setZ(i, speed);
      move.setW(i, from);
      lever.fill(0, i * 3, i * 3 + 3);
    }
  });
  shape.dispose();
  return [all];
}

/** Icicles under the edge of a floe: three faces each. Battery saver makes do with fewer. */
function icicles(floe, preset) {
  return alongRim(floe, preset === 'saver' ? 0.8 : 0.3).map(([x, z, nx, nz, n]) => {
    const length = 0.12 + 0.13 * Math.abs(Math.sin(n * 2.7 + 0.5));
    const cone = new ConeGeometry(0.055, length, 3, 1, true);
    cone.deleteAttribute('uv');
    cone.rotateX(Math.PI).rotateY(Math.atan2(nx, nz)).translate(x - nx * 0.05, -0.07 - length / 2, z - nz * 0.05);
    return paint(cone, '#b9e2fb');
  });
}

/** Icebergs far off under fresh snow: [x, z, size, a table].
 * @type {[number, number, number, boolean?][]} */
const BERGS = [
  [-4.6, FAR.back - 2.6, 2.9], [3.8, FAR.back - 3.2, 2.5, true], [-FAR.x - 1.4, -3.8, 2.4, true], [FAR.x + 1.5, -4.6, 2.9],
  [-FAR.x - 2.6, 3.2, 2], [FAR.x + 2.2, 2, 2.2], [-FAR.x - 1.4, FAR.front + 1, 1.7], [FAR.x + 1.8, FAR.front, 1.8, true],
];
const bergs = (first) => (d, rnd) => BERGS.slice(first, first + 2)
  .flatMap(([x, z, size, table]) => iceberg(rnd, size, BERG, { table }).map((g) => g.translate(x, -0.35, z)));

export default createStirredPlace({
  name: 'storm',
  mist: { lift: 0.15, strength: 0.3, grey: 0.15 },
  sea: { deep: 0x3d5a74, shallow: 0x7b98ac, light: 0xe6f0f8, wave: 1.8 },
  light: LIGHT,
  ice: ICE,
  far: [bergs(0), bergs(2), bergs(4), bergs(6)],
}, {
  things: THINGS,
  rim: icicles,
  more: (box, plan, preset) => [...flakes(box, plan, preset), ...pipLamps(plan, preset)],
}, DETAIL);
