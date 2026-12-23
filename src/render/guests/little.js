/**
 * @file The little penguin: the smallest of all, blue on its back, with pale
 * grey-blue eyes and pink feet. It leans forward and rocks as it walks, and comes
 * home to its burrow at dusk. At a tap it goes in, turns round and brays from
 * the door. Sources: docs/progress/K1.md.
 */

import { BufferAttribute, BufferGeometry } from 'three';
import { blob, paint, soft, tube } from '../engine/geo.js';
import { both, during, ease, mix, penguinKind, waddle } from './stance.js';

const TALL = 0.5;

/** @type {import('./bird.js').Look} */
const look = {
  tall: TALL,
  wide: 1.06,
  profile: [
    [0.02, 0], [0.035, 0.15], [0.08, 0.245], [0.18, 0.31], [0.31, 0.325], [0.43, 0.3], [0.54, 0.25],
    [0.6, 0.225], [0.68, 0.235], [0.77, 0.255], [0.86, 0.235], [0.93, 0.185], [0.975, 0.11], [1, 0],
  ],
  neck: 0.63,
  coat: '#4c78b8',
  belly: { half: 1.15, low: 0.06, high: 0.62 },
  eye: { y: 0.8, phi: 0.5, r: 0.066, iris: '#b9d2e0' },
  bill: { y: 0.73, long: 0.13, thick: 0.058, colour: '#4a5163', lower: '#5d6478' },
  feet: { colour: '#ffc4b8', long: 0.12 },
  tail: { long: 0.1 },
  marks(surface, detail, fine) {
    // Its ear coverts are slate-grey and fade to white underneath.
    const chin = (colour, low, high, half, lift) => surface.patch({
      from: -half, to: half, low: (u) => low - 0.03 * (1 - (2 * u - 1) ** 2), high: (u) => high - 0.06 * (1 - (2 * u - 1) ** 2),
      cols: Math.max(6, Math.round(12 * fine)), rows: 3, lift,
    }, colour);
    return { head: { details: [chin('#8ea6bf', 0.66, 0.78, 1.55, 0.008), chin('#fbfdff', 0.6, 0.71, 1.25, 0.012)] } };
  },
};

/** It leans forward on its way, with its head up and its flippers a little back. */
function stance(p) {
  p.lean = 0.34;
  p.pitch = -0.3;
  p.sweepL = 0.3;
  p.sweepR = 0.3;
}

const k = (x, y, z) => [x * TALL, y * TALL, z * TALL];
const FRONT = -0.46;
const BACK = -1.2;

/** A vault of earth from front to back, seen from outside or from within. */
function vault(sides, wide, high, within, colour) {
  const positions = [];
  const index = [];
  for (let j = 0; j <= 1; j += 1) {
    for (let i = 0; i <= sides; i += 1) {
      const a = (i / sides) * Math.PI;
      positions.push(...k(-Math.cos(a) * wide, Math.sin(a) * high, j ? BACK : FRONT));
    }
  }
  for (let i = 0; i < sides; i += 1) {
    const [a, b, c, d] = [i, i + 1, i + sides + 1, i + sides + 2];
    if (within) index.push(a, b, c, b, d, c);
    else index.push(a, c, b, b, c, d);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return paint(geometry, colour);
}

function burrow(detail) {
  const sides = Math.max(7, detail.sides);
  const arch = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 6) * Math.PI;
    return k(-Math.cos(a) * 0.62, Math.sin(a) * 1.18 + 0.05, FRONT);
  });
  return {
    name: 'burrow', pivot: [0, 0, 0],
    shapes: [
      vault(sides, 0.66, 1.24, false, soft('#a98d6c')),
      tube({
        path: arch, steps: sides * 2, sides: detail.tube[1] > 5 ? 6 : 4, radius: () => 0.065 * TALL,
        color: (t, theta, out) => out.set('#c3a67f'),
      }),
      // The back of the vault, and a tuft of grass on top.
      blob({ c: k(0, 0.6, BACK), r: k(0.6, 0.6, 0.06), seg: detail.mid }, soft('#8f7557')),
      ...[-1, 0, 1].map((i) => blob({
        c: k(i * 0.15, 1.3, -0.62), r: k(0.035, 0.14, 0.035), seg: detail.tiny, rot: [0, 0, -i * 0.5],
      }, soft('#7faa63'))),
    ],
    details: [vault(sides, 0.58, 1.16, true, '#4d3d33'), blob({ c: k(0, 0.57, BACK + 0.07), r: k(0.55, 0.55, 0.02), seg: detail.mid }, '#3f322a')],
  };
}

const INSIDE = -0.55;

/** Home at dusk: in at the door, round, a loud bray, and out again. */
function act(p, t) {
  stance(p);
  p.turn = Math.PI * (ease(0.05, 0.5, t) + ease(1.85, 2.35, t));
  // A whole turn is the same as none, and is where it began.
  if (t >= 2.35) p.turn = 0;
  p.z = INSIDE * (ease(0.5, 1.85, t) - ease(3.95, 5.05, t));
  waddle(p, t * 13, during(0.05, 2.35, t, 0.2) + during(3.95, 5.1, t, 0.2));
  // There is little room inside: it stands up straight to turn round.
  const tuck = during(1.6, 2.6, t, 0.25);
  p.lean = mix(p.lean, 0, tuck);
  p.pitch = mix(p.pitch, 0, tuck);
  const bray = during(2.4, 3.9, t, 0.25);
  p.lean = mix(p.lean, 0.1, bray);
  p.pitch = mix(p.pitch, -0.75, bray);
  p.jaw = bray * (0.65 + 0.35 * Math.sin(t * 17));
  p.stretch += bray * 0.05 * Math.sin(t * 17);
  p.spreadL += 0.5 * bray;
  p.spreadR += 0.5 * bray;
  both(p, 'sweep', mix(p.sweepL, -0.15, bray));
}

export const little = penguinKind({
  look,
  seed: 0.6,
  long: 5.4,
  sounds: [[0.6, 'step'], [0.95, 'step'], [1.3, 'step'], [2.55, 'call'], [3.15, 'call'], [4.1, 'step'], [4.55, 'step']],
  doings: [['preen', 0.18], ['shuffle', 0.28], ['flap', 0.1], ['shake', 0.14]],
  act,
  stance,
  props: (detail) => [burrow(detail)],
});
