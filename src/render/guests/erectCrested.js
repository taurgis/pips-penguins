/**
 * @file The erect-crested penguin: two brushes of yellow feathers that stand
 * straight up, one beside the other, and pale skin round the root of a slim bill.
 * It is the only crested penguin that can lay its crest down and put it up again:
 * at a tap it does, and then swings its head high in slow wide arcs. Sources:
 * docs/progress/K3.md.
 */

import { blob, soft } from '../engine/geo.js';
import { STANDING } from './bird.js';
import { surfaceOf } from './shapes.js';
import { both, during, ease, mix, penguinKind } from './stance.js';
import { onSkin, pair, strand } from './tufts.js';

const GOLD = '#ffdc55';

/** @type {import('./bird.js').Look} */
const look = {
  tall: 0.86,
  profile: STANDING,
  neck: 0.66,
  coat: '#141a26',
  belly: { half: 1.1, low: 0.06, high: 0.63 },
  eye: { y: 0.808, phi: 0.5, r: 0.046, iris: '#8a3a2a' },
  bill: { y: 0.748, long: 0.18, thick: 0.056, colour: '#c9662c', lower: '#ab5222' },
  feet: { colour: '#eec3b4' },
  marks(surface, detail) {
    const skin = surface.patch({
      from: -0.5, to: 0.5, lift: 0.016, cols: 8, rows: 1,
      low: (u) => 0.705 + 0.02 * (2 * u - 1) ** 2, high: (u) => 0.79 - 0.03 * (2 * u - 1) ** 2,
    }, '#d9e8f2');
    // The brow that the brush stands on, rising from the bill over the eye.
    const brow = pair(surface, detail, [[0.24, 0.79], [0.55, 0.862, 0.014], [1.0, 0.908, 0.016], [1.6, 0.93, 0.018]],
      0.018, GOLD, { end: 0.85, root: 0.5 });
    return { head: { details: [skin, ...brow] } };
  },
};

/** Where the brush stands on the brow: angle round the head and height. */
const ROOTS = [[0.55, 0.862], [0.85, 0.894], [1.15, 0.915], [1.45, 0.928], [1.75, 0.93]];

/** One brush, its feathers up and a little out and back. */
function brush(detail, surface, side) {
  const s = surface.tall;
  const feathers = ROOTS.map(([phi, y], i) => {
    const [root] = onSkin(surface, [[phi, y, 0.006]], side);
    const long = (0.1 + 0.018 * i) * s;
    const tip = [root[0] + side * 0.035 * s, root[1] + long, root[2] - (0.02 + 0.012 * i) * s];
    const middle = root.map((v, k) => mix(v, tip[k], 0.5) + (k === 0 ? side * 0.008 * s : 0));
    return strand(detail, [root, middle, tip], 0.022 * s, GOLD, { steps: 2, end: 0.15 });
  });
  return { name: side < 0 ? 'crestL' : 'crestR', in: 'head', pivot: [0, 0.91 * s, 0], shapes: feathers };
}

function things(detail) {
  const surface = surfaceOf(look.profile, look.tall, look.wide);
  const s = look.tall;
  // Bare rock: where it breeds hardly anything grows.
  const rock = (x, z, r) => blob({ c: [x * s, r * 0.45 * s, z * s], r: [r * s, r * 0.55 * s, r * 0.85 * s], seg: detail.small, rot: [0, x * 4, 0] }, soft('#8d959d'));
  return [
    brush(detail, surface, -1), brush(detail, surface, 1),
    { name: 'rocks', pivot: [0, 0, 0], shapes: [rock(-0.52, -0.2, 0.17), rock(-0.68, 0.02, 0.1), rock(0.56, -0.28, 0.13)] },
  ];
}

/** Down, up, down, up: then the head high, swinging from side to side. */
function act(p, t) {
  p.crest = during(0.3, 1.05, t, 0.28) + during(1.35, 2.1, t, 0.28);
  p.pitch += 0.35 * p.crest;
  p.stretch -= 0.04 * p.crest;
  const swing = during(2.25, 5.3, t, 0.55);
  const wave = Math.sin((t - 2.25) * 4.2);
  p.pitch -= 0.85 * swing;
  p.yaw += wave * 0.75 * swing;
  p.roll -= wave * 0.18 * swing;
  p.sway -= wave * 0.05 * swing;
  p.stretch += 0.04 * swing;
  p.jaw = swing * (0.45 + 0.4 * Math.abs(Math.sin(t * 8.4)));
  const open = ease(2.25, 2.8, t) * (1 - ease(4.8, 5.35, t));
  both(p, 'spread', p.spreadL + 0.55 * open);
}

function handle({ bone }, moment, p) {
  // `crest` is 0 while it stands up, as it mostly does, and 1 when laid down.
  const flat = p.crest;
  for (const name of ['crestL', 'crestR']) {
    bone[name].scale.set(1 + 0.04 * flat, 1 - 0.72 * flat, 1 + 0.06 * flat);
    bone[name].rotation.x = -0.18 * flat;
  }
}

export const erectCrested = penguinKind({
  look,
  seed: 5.6,
  long: 5.6,
  sounds: [[0.35, 'grunt'], [2.5, 'call'], [3.9, 'call']],
  doings: [['preen', 0.22], ['shake', 0.18], ['flap', 0.12], ['shuffle', 0.14], ['stretch', 0.1]],
  act,
  props: things,
  handle,
});
