/**
 * @file The hats and scarves. Each hat has a shape of its own, so that they are
 * told apart in grey too: a round one with a bobble, a tall point, two big ear
 * muffs, a flat brim with a tube on it, and for the rainbow hat a bunch of balls.
 * They also differ in lightness, for a child who sees colours poorly: the point is
 * light, the muffs less so, the bobble hat middle with white, the tube dark.
 */

import {
  blob, cyl, ring, soft,
} from '../engine/geo.js';
import { HAT_SEAT, HEAD_MIDDLE } from '../swim/body.js';

/** @typedef {import('../../contracts.js').Hat} Hat */

export const COLOURS = Object.freeze(/** @type {Record<Hat, string>} */ ({
  bobble: '#f0364d', party: '#ffd84a', muffs: '#6fcbff', top: '#17703f', rainbow: '#ffffff',
}));
const BOW = ['#ff4f62', '#ff9d2e', '#ffd23e', '#4fbf6a', '#2a9be6', '#9a6cf0'];
const WHITE = '#fdfdff';
const PINK = '#ff7fa8';

const FLAT_ROUND = [Math.PI / 2, 0, 0];

/** How much larger than its build every hat is drawn, about this height on the head. Ear muffs
 *  grow less to the sides, where the neighbour is. */
const BIG = 1.35;
const WIDE = Object.freeze({ muffs: 1.12 });
const ON_HEAD = 0.74;

/** @type {Record<Hat, (fine: any) => import('three').BufferGeometry[]>} */
const HATS = {
  bobble: (fine) => [
    blob({ c: [0, 0.82, 0], r: [0.19, 0.14, 0.178], seg: fine.dome }, soft(COLOURS.bobble)),
    ring({ c: [0, 0.8, 0], radius: 0.174, tube: 0.04, seg: fine.ring, rot: FLAT_ROUND }, soft(WHITE)),
    blob({ c: [0, 0.985, 0], r: [0.082, 0.08, 0.082], seg: fine.pom }, soft(WHITE)),
  ],
  party: (fine) => [
    cyl({ c: [0, 1.02, 0], r: 0.145, top: 0.014, len: 0.36, sides: fine.sides }, soft(COLOURS.party)),
    ring({ c: [0, 0.855, 0], radius: 0.142, tube: 0.022, seg: fine.ring, rot: FLAT_ROUND }, soft(PINK)),
    ring({ c: [0, 0.985, 0], radius: 0.093, tube: 0.018, seg: fine.ring, rot: FLAT_ROUND }, WHITE),
    blob({ c: [0, 1.19, 0], r: [0.052, 0.052, 0.052], seg: fine.pom }, soft(PINK)),
  ],
  muffs: (fine) => [
    ...[-1, 1].flatMap((side) => [
      blob({ c: [0.252 * side, 0.64, -0.01], r: [0.07, 0.1, 0.1], seg: fine.disc }, soft(COLOURS.muffs)),
      blob({ c: [0.308 * side, 0.64, -0.01], r: [0.022, 0.056, 0.056], seg: fine.tiny }, WHITE),
    ]),
    // The band over the head: half a ring, a little lower than it is wide.
    ring({ c: [0, 0, 0], radius: 0.228, tube: 0.028, seg: fine.band, arc: Math.PI }, WHITE)
      .scale(1, 0.93, 1).translate(0, 0.645, -0.01),
  ],
  top: (fine) => [
    cyl({ c: [0, 0.81, 0], r: 0.201, len: 0.036, sides: fine.sides + 4 }, soft(COLOURS.top)),
    cyl({ c: [0, 0.945, 0], r: 0.13, top: 0.148, len: 0.25, sides: fine.sides }, soft(COLOURS.top)),
    cyl({ c: [0, 0.862, 0], r: 0.14, top: 0.144, len: 0.058, sides: fine.sides }, WHITE),
  ],
  rainbow: (fine) => [
    blob({ c: [0, 0.82, 0], r: [0.19, 0.14, 0.178], seg: fine.dome }, soft(WHITE)),
    blob({ c: [0, 0.97, 0], r: [0.055, 0.055, 0.055], seg: fine.pom }, soft(WHITE)),
    ...BOW.map((colour, k) => {
      const angle = (k / BOW.length) * Math.PI * 2;
      return blob({ c: [Math.sin(angle) * 0.062, 0.965, Math.cos(angle) * 0.062], r: [0.047, 0.047, 0.047], seg: fine.tiny }, soft(colour));
    }),
  ],
};

/** @param {Hat} hat @param {any} fine how finely, from body.js */
export const hatShapes = (hat, fine) => HATS[hat](fine).map((part) => {
  part.translate(0, -ON_HEAD, 0).scale(WIDE[hat] ?? BIG, BIG, BIG).translate(0, ON_HEAD, 0);
  const { up, back } = HAT_SEAT[hat];
  return part.translate(0, -HEAD_MIDDLE, 0).rotateX(-back).translate(0, HEAD_MIDDLE + up, 0);
});

/** The scarf round its neck and the end that hangs down, in the colour of the hat. */
export function scarfShapes(hat, fine) {
  const colour = hat === 'rainbow'
    ? (x, y, z, nx, ny, nz, out) => out.set(BOW[Math.floor((Math.atan2(x, z) / (Math.PI * 2) + 0.5) * BOW.length) % BOW.length])
    : soft(COLOURS[hat]);
  return [
    ring({ c: [0, 0, 0], radius: 0.214, tube: 0.042, seg: fine.scarf, rot: FLAT_ROUND }, colour)
      .scale(1, 1, 0.94).translate(0, 0.545, 0),
    blob({ c: [0.105, 0.455, 0.236], r: [0.048, 0.092, 0.026], seg: fine.end, rot: [0, 0, 0.22] }, soft(hat === 'rainbow' ? BOW[3] : COLOURS[hat])),
  ];
}
