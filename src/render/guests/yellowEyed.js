/**
 * @file The yellow-eyed penguin, the hoiho of New Zealand: yellow eyes in a pale
 * yellow band that runs round the back of its head, a fawn face and a long,
 * slender, reddish bill. It nests hidden under plants. At a tap it walks round
 * behind its bush, peeks out on one side, comes back and shouts: hoiho means
 * "noise shouter". Sources: docs/progress/K2.md.
 */

import { blob, soft } from '../engine/geo.js';
import { joints, STANDING } from './bird.js';
import { both, during, ease, mix, penguinKind, waddle } from './stance.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.96,
  wide: 0.96,
  profile: STANDING,
  neck: 0.66,
  coat: '#4a5d7e',
  belly: { half: 1.15, low: 0.06, high: 0.66 },
  eye: { y: 0.83, phi: 0.6, r: 0.054, iris: '#ffd21c' },
  bill: { y: 0.755, long: 0.22, thick: 0.046, colour: '#c4603f', lower: '#e9b89a' },
  feet: { colour: '#ffa9a4' },
  tail: { long: 0.15 },
  marks(surface, detail, fine) {
    const cols = Math.max(12, Math.round(26 * fine));
    // The fawn sides of its head and its throat.
    const face = surface.patch({
      from: -1.9, to: 1.9, low: () => 0.625, high: (u) => 0.9 - 0.04 * Math.abs(2 * u - 1) ** 2,
      cols, rows: Math.max(4, Math.round(8 * fine)), lift: 0.014,
    }, '#c9ab84');
    // The band: from each eye round the back of the head.
    const band = surface.patch({
      from: 0.45, to: 2 * Math.PI - 0.45,
      low: (u) => 0.805 + 0.035 * Math.sin(Math.PI * u),
      high: (u) => 0.868 + 0.035 * Math.sin(Math.PI * u),
      cols: Math.round(cols * 1.3), rows: 2, lift: 0.024,
    }, '#ffe46a');
    // Black and yellow flecks on its crown.
    const flecks = [[0, 0.93], [-0.45, 0.915], [0.45, 0.915], [-0.2, 0.955], [0.22, 0.952], [0, 0.89]]
      .slice(0, fine > 0.5 ? 6 : 3).map(([phi, y], i) => {
        const { p, n } = surface.at(phi, y * look.tall, 0.01 * look.tall);
        return blob({
          c: p, r: [0.013, 0.032, 0.009].map((v) => v * look.tall), seg: detail.tiny,
          rot: [-Math.asin(n[1]), Math.atan2(n[0], n[2]), 0],
        }, i % 2 ? '#e7c758' : '#2c3344');
      });
    return { body: { details: [face, band, ...flecks] } };
  },
};

/** Its bush, beside it: the sea that it comes out of is on the other side. */
const BUSH = [0.82, 0.06];
/** Each clump: from the bush's middle, how wide and how high. */
const CLUMPS = [[0, 0.33, 0, 0.3, 0.38], [-0.22, 0.22, 0.05, 0.19, 0.24], [0.21, 0.2, 0.04, 0.18, 0.22], [0.04, 0.6, -0.02, 0.2, 0.22], [-0.1, 0.18, 0.18, 0.16, 0.2]];

function bush(detail) {
  const { tall } = joints(look);
  const flat = (v) => { v.y = Math.max(v.y, -0.19 * tall); };
  const shapes = CLUMPS.map(([x, y, z, r, h], i) => blob({
    c: [(BUSH[0] + x) * tall, y * tall, (BUSH[1] + z) * tall], r: [r, h, r].map((v) => v * tall * 0.9),
    seg: detail.mid, shape: y < h ? flat : null,
  }, soft(i % 2 ? '#3f8a5a' : '#57a266')));
  return [{ name: 'bush', pivot: [0, 0, 0], shapes }];
}

/** The way behind the bush, as places and the times it is there. */
const WAY = [
  [0.15, 0, 0],
  [0.9, 0.37, -0.45],
  [1.65, 0.78, -0.53],
  [2.15, 0.78, -0.53],
  [2.55, 0.46, -0.58],
  [3.05, 0.46, -0.58],
  [3.75, 0.33, -0.38],
  [4.45, 0, 0],
];

function place(p, t) {
  for (let i = 1; i < WAY.length; i += 1) {
    const [at, x, z] = WAY[i];
    const [was, fromX, fromZ] = WAY[i - 1];
    if (t > at && i < WAY.length - 1) continue;
    const k = ease(was, at, t);
    p.x = mix(fromX, x, k);
    p.z = mix(fromZ, z, k);
    return;
  }
}

/** Which way it faces: sideways where it walks, and to the child when it peeks and shouts. */
const FACING = [[0, 0], [0.45, 1.5], [1.65, 1.5], [2.3, 0], [3.3, 0], [3.65, -1], [4.4, -1], [4.75, 0]];

function facing(p, t) {
  for (let i = 1; i < FACING.length; i += 1) {
    const [at, turn] = FACING[i];
    p.turn = mix(p.turn, turn, ease(at - 0.35, at, t));
  }
}

const SHOUTS = [4.8, 5.45, 6.1];

function act(p, t) {
  place(p, t);
  facing(p, t);
  waddle(p, t * 13, during(0.1, 1.75, t, 0.15) + during(2.1, 2.6, t, 0.12) + during(3.1, 4.55, t, 0.15));
  // The peek: it leans out and looks.
  const peek = during(2.4, 3.2, t, 0.25);
  p.sway += 0.12 * peek;
  p.roll += 0.3 * peek;
  p.stretch += 0.03 * peek;
  // Three shouts, its bill to the sky.
  const whole = during(4.6, 6.75, t, 0.3);
  p.pitch -= 0.3 * whole;
  both(p, 'sweep', 0.4 * whole);
  both(p, 'spread', p.spreadL + 0.4 * whole);
  for (const from of SHOUTS) {
    const out = during(from, from + 0.55, t, 0.16);
    p.pitch -= 0.5 * out;
    p.stretch += 0.055 * out;
    p.jaw += out;
    p.eyes *= 1 - 0.4 * out;
  }
}

export const yellowEyed = penguinKind({
  look,
  seed: 9.6,
  long: 7,
  sounds: [[0.3, 'step'], [0.9, 'step'], [3.2, 'step'], [3.9, 'step'], ...SHOUTS.map((at) => /** @type {[number, 'call']} */ ([at, 'call']))],
  doings: [['preen', 0.22], ['shuffle', 0.14], ['flap', 0.1], ['stretch', 0.14], ['shake', 0.12]],
  act,
  props: bush,
});
