/**
 * @file The macaroni: a crest of orange-yellow feathers that starts in the middle
 * of its forehead and sweeps back, red eyes, a heavy orange-brown bill with pink
 * skin beside it, and pink feet. At a tap it bows, then stretches its head up and
 * waves it from side to side as it brays. Sources: docs/progress/K1.md.
 */

import { STANDING } from './bird.js';
import { plume } from './plume.js';
import { both, during, penguinKind, REST } from './stance.js';

const TALL = 0.9;

/** @type {import('./bird.js').Look} */
const look = {
  tall: TALL,
  wide: 1.05,
  profile: STANDING,
  neck: 0.66,
  coat: '#232c42',
  belly: { half: 1.08, low: 0.06, high: 0.6 },
  eye: { y: 0.805, phi: 0.55, r: 0.047, iris: '#b04a38', soft: true },
  bill: { y: 0.73, long: 0.18, thick: 0.074, colour: '#d9712f', lower: '#b8561f', droop: 0.025 },
  feet: { colour: '#ff9d9c' },
  marks(surface, detail, fine) {
    // Bare pink skin from the root of the bill to the eye.
    const skin = [-1, 1].map((side) => surface.patch({
      from: 0.22 * side, to: 0.62 * side, low: (u) => 0.722 + 0.02 * u, high: (u) => 0.765 + 0.012 * u,
      cols: Math.max(3, Math.round(5 * fine)), rows: 2, lift: 0.012,
    }, '#ff9fae'));
    return { head: { details: skin } };
  },
};

const k = (x, y, z) => [x * TALL, y * TALL, z * TALL];

/** The feathers of one side, from the forehead back to the nape, above the eye. */
function crest(detail, side) {
  const x = (v) => v * side;
  const root = k(x(0.015), 0.915, 0.19);
  const feathers = [
    // Aside and down, past the eye; then higher ones, flying back.
    [[0.21, 0.91, 0.08], [0.31, 0.77, -0.08], '#ffa51e'],
    [[0.19, 0.975, 0.05], [0.31, 0.87, -0.18], '#ffc52b'],
    [[0.11, 1.015, 0.03], [0.2, 0.96, -0.25], '#ffb020'],
    [[0.04, 1.02, 0.06], [0.07, 1.015, -0.24], '#ffd23c'],
  ];
  return {
    name: side < 0 ? 'crestL' : 'crestR', in: 'head', pivot: root,
    shapes: feathers.map(([[ax, ay, az], [bx, by, bz], colour]) => plume(
      detail, [root, k(x(ax), ay, az), k(x(bx), by, bz)], 0.028 * TALL, colour)),
  };
}

/** It bows and throbs, then stretches up and waves its head, braying. */
function act(p, t) {
  const bow = during(0.15, 1.6, t, 0.45);
  p.lean = 0.55 * bow;
  p.pitch = 0.55 * bow;
  p.stretch = 0.035 * Math.sin(t * 16) * during(0.55, 1.45, t, 0.2);
  both(p, 'sweep', 0.6 * bow);
  const up = during(1.6, 4.7, t, 0.4);
  p.pitch -= 0.7 * up;
  p.stretch += 0.05 * up;
  const wave = during(2.0, 4.3, t, 0.35);
  p.yaw = Math.sin((t - 2) * 8.5) * 0.85 * wave;
  p.roll = Math.sin((t - 2) * 8.5) * 0.16 * wave;
  p.crest = Math.sin((t - 2) * 8.5 - 1) * wave;
  p.jaw = up * (0.65 + 0.35 * Math.sin(t * 19));
  p.spreadL = REST.spreadL + 0.8 * up + Math.sin(t * 8.5) * 0.12 * wave;
  p.spreadR = REST.spreadR + 0.8 * up - Math.sin(t * 8.5) * 0.12 * wave;
}

function handle({ bone }, { calm, t, what }, p) {
  const flick = calm ? 0 : p.crest * 0.18 + (what === 'live' ? Math.sin(t * 1.9) * 0.025 : 0);
  bone.crestL.rotation.set(0, 0, flick);
  bone.crestR.rotation.set(0, 0, flick);
}

export const macaroni = penguinKind({
  look,
  seed: 3.4,
  long: 5.1,
  sounds: [[0.6, 'call'], [2.1, 'call'], [3.1, 'call']],
  doings: [['preen', 0.2], ['shuffle', 0.14], ['flap', 0.12], ['shake', 0.18], ['stretch', 0.1]],
  act,
  props: (detail) => [crest(detail, -1), crest(detail, 1)],
  handle,
});
