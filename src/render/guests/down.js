/**
 * @file An emperor chick in parts: silver-grey down, a black cap, a white mask
 * round each eye and a small black bill. The huddle is made of five of them
 * (chicks.js), and the emperor carries one on its feet (emperor.js).
 */

import { blob, cyl, soft } from '../engine/geo.js';
import { INK } from '../../shared/colors.js';

/** @typedef {import('./rig.js').Part} Part */

const DOWN = '#aeb9c6';
const DARK = '#1d2230';

/**
 * The parts of one chick that stands at `[x, y, z]`, `c` high, its pieces named
 * after `name`: itself, `Head`, `Jaw` and its flippers `L` and `R`.
 * @param {any} detail of `DETAIL` @param {string} name @param {string} parent
 * @param {number[]} at @param {number} c @returns {Part[]}
 */
export function downy(detail, name, parent, [x, y, z], c) {
  const coarse = detail.sides <= 6;
  const little = coarse ? detail.tiny : detail.small;
  const ball = (dx, dy, dz, r, seg, colour) => blob({ c: [x + dx * c, y + dy * c, z + dz * c], r: r.map((v) => v * c), seg }, colour);
  const beak = (dy, long, thick) => cyl({
    c: [x, y + dy * c, z + (0.19 + long / 2) * c], r: thick * c, top: 0.012 * c, len: long * c, axis: 'z', sides: coarse ? 4 : detail.sides,
  }, DARK);
  return [
    {
      name, in: parent, pivot: [x, y + 0.08 * c, z],
      shapes: [
        ball(0, 0.36, 0, [0.29, 0.34, 0.26], detail.mid, soft(DOWN)),
        ...[-1, 1].map((side) => ball(side * 0.13, 0.04, 0.12, [0.09, 0.04, 0.14], detail.tiny, soft('#4a4f5c'))),
      ],
    },
    {
      name: `${name}Head`, in: name, pivot: [x, y + 0.64 * c, z],
      shapes: [ball(0, 0.79, 0, [0.23, 0.21, 0.21], detail.mid, soft(DARK))],
      details: [
        // The white mask, and in it the black eyes.
        ...[-1, 1].map((side) => ball(side * 0.09, 0.785, 0.13, [0.115, 0.125, 0.095], little, '#fbfcff')),
        ...[-1, 1].map((side) => ball(side * 0.095, 0.8, 0.222, [0.045, 0.05, 0.022], detail.tiny, INK)),
        beak(0.745, 0.12, 0.05),
      ],
    },
    { name: `${name}Jaw`, in: `${name}Head`, pivot: [x, y + 0.72 * c, z + 0.18 * c], details: coarse ? [] : [beak(0.715, 0.08, 0.032)] },
    ...[-1, 1].map((side) => ({
      name: `${name}${side < 0 ? 'L' : 'R'}`, in: name, pivot: [x + side * 0.25 * c, y + 0.52 * c, z],
      shapes: [ball(side * 0.28, 0.37, 0, [0.05, 0.18, 0.1], little, soft('#99a4b3'))],
    })),
  ];
}
