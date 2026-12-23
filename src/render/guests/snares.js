/**
 * @file The Snares penguin: a heavy orange bill with bare pink skin round its
 * root, and thin yellow brows that spread into a V of feathers behind the eyes.
 * It roosts in trees: at a tap it hops up on to a low branch, settles, brays and
 * hops down again. Sources: docs/progress/K3.md.
 */

import { Color } from 'three';
import { blob, soft, tube } from '../engine/geo.js';
import { STANDING } from './bird.js';
import { arch, both, during, ease, penguinKind, REST, waddle } from './stance.js';
import { onSkin, pair, strand } from './tufts.js';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.81,
  profile: STANDING,
  neck: 0.66,
  coat: '#161c28',
  belly: { half: 1.08, low: 0.06, high: 0.63 },
  eye: { y: 0.815, phi: 0.5, r: 0.048, iris: '#9c3f2b' },
  bill: { y: 0.75, long: 0.19, thick: 0.082, colour: '#f2731f', lower: '#d85d14' },
  feet: { colour: '#f4cdc4' },
  marks(surface, detail) {
    // Bare skin, pink, round the root of the bill and down to the gape.
    const skin = surface.patch({
      from: -0.55, to: 0.55, lift: 0.016, cols: 8, rows: 2,
      low: (u) => 0.685 + 0.03 * (2 * u - 1) ** 2,
      high: (u) => 0.79 - 0.045 * (2 * u - 1) ** 2,
    }, '#f49aa6');
    const brow = pair(surface, detail, [[0.22, 0.8], [0.5, 0.875, 0.012], [0.95, 0.91, 0.016]], 0.014, '#ffd21f', { end: 0.9 });
    // Behind the eye the feathers leave the head, out and back: a V from the front.
    const fan = [-1, 1].flatMap((side) => [
      [[0.95, 0.91, 0.014], [1.45, 0.95, 0.06], [2.0, 0.98, 0.1]],
      [[0.95, 0.91, 0.014], [1.5, 0.91, 0.06], [2.1, 0.9, 0.09]],
    ].map((points) => strand(detail, onSkin(surface, points, side), 0.019 * surface.tall, '#ffd21f')));
    return { head: { shapes: fan, details: [skin, ...brow] } };
  },
};

/** The top of the branch beside it, where it sits, in parts of its height. */
const PERCH = { x: 0.62, y: 0.2, z: 0 };
const WOOD = '#8a6446';

/** A crooked bough of a tree daisy, up from its old stem, with leaves at the tips. */
function branch(detail) {
  const s = look.tall;
  const { x, y, z } = PERCH;
  const paint = new Color(WOOD);
  const limb = (path, thick, thin) => tube({
    path: path.map((p) => p.map((v) => v * s)), sides: detail.sides > 8 ? 6 : 4, steps: detail.sides > 8 ? 7 : detail.sides > 6 ? 5 : 3,
    radius: (t) => (thick + (thin - thick) * t) * s,
    color: (t, theta, out) => out.copy(paint),
  });
  const leaves = (lx, ly, lz) => [[0, 0, 0.5], [0.06, 0.05, -0.4]].map(([dx, dy, tilt]) => blob({
    c: [(lx + dx) * s, (ly + dy) * s, lz * s], r: [0.085 * s, 0.032 * s, 0.045 * s], seg: detail.tiny, rot: [0, tilt, tilt],
  }, soft('#6b9a63')));
  return [{
    name: 'branch', pivot: [0, 0, 0],
    shapes: [
      // The old stem, and the limb that leaves it, nearly level where it is sat on.
      limb([[x + 0.4, 0.085, z - 0.06], [x + 0.32, 0.17, z - 0.03], [x + 0.39, 0.4, z - 0.08]], 0.1, 0.048),
      limb([[x + 0.36, 0.12, z - 0.03], [x + 0.16, y - 0.07, z], [x - 0.08, y - 0.062, z + 0.01], [x - 0.26, y - 0.02, z + 0.02]], 0.078, 0.036),
      limb([[x - 0.1, y - 0.07, z], [x - 0.17, y - 0.14, z + 0.1], [x - 0.23, 0.035, z + 0.14]], 0.038, 0.022),
      ...leaves(x + 0.38, 0.43, z - 0.08), ...leaves(x - 0.3, y + 0.02, z + 0.02),
    ],
  }];
}

const UP = [1.0, 1.55];
const DOWN = [4.55, 5.1];

/** It turns to its branch, hops up, settles, brays and hops down again. */
function act(p, t) {
  const up = ease(UP[0], UP[1], t) * (1 - ease(DOWN[0], DOWN[1], t));
  const over = arch(UP[0], UP[1], t) + arch(DOWN[0], DOWN[1], t);
  p.x = PERCH.x * up;
  p.z = PERCH.z * up;
  p.y = PERCH.y * up + 0.24 * over;
  // Turns to the branch, then to the child; on the way down it turns for home.
  p.turn = (Math.PI / 2) * (ease(0.2, 0.85, t) - ease(1.7, 2.4, t))
    - (Math.PI / 2) * (ease(3.95, 4.45, t) - ease(5.2, 5.8, t));
  waddle(p, t * 11, during(0.2, 0.9, t, 0.15) + during(3.95, 4.5, t, 0.12) + during(5.2, 5.85, t, 0.15));
  const crouch = arch(UP[0] - 0.3, UP[0] + 0.05, t) + arch(UP[1] - 0.05, UP[1] + 0.3, t)
    + arch(DOWN[0] - 0.3, DOWN[0] + 0.05, t) + arch(DOWN[1] - 0.05, DOWN[1] + 0.3, t);
  p.stretch -= 0.11 * crouch;
  both(p, 'spread', p.spreadL + 0.75 * over);
  p.footL += 0.06 * over;
  p.footR += 0.06 * over;
  // Settled: its head drawn down, its eyes nearly shut.
  const rest = during(2.4, 3.1, t, 0.25);
  p.stretch -= 0.05 * rest;
  p.eyes *= 1 - 0.75 * rest;
  // And the loud, pulsing bray.
  const call = during(3.05, 3.95, t, 0.22);
  p.pitch -= 0.7 * call;
  p.stretch += 0.06 * call;
  p.jaw = call * (0.65 + 0.35 * Math.sin(t * 30));
  both(p, 'spread', p.spreadL + (0.45 - REST.spreadL) * call);
}

export const snares = penguinKind({
  look,
  seed: 4.3,
  long: 6,
  sounds: [[0.35, 'step'], [UP[0], 'hop'], [UP[1], 'step'], [3.1, 'call'], [DOWN[0], 'hop'], [DOWN[1], 'step']],
  doings: [['preen', 0.24], ['shake', 0.14], ['flap', 0.12], ['shuffle', 0.12], ['stretch', 0.1]],
  act,
  props: branch,
});
