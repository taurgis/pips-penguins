/**
 * @file How big the floe of a level is in world units, where its spots are, where Pip has his small
 * floes and how far a floe leans (contracts.js, `FloePlan`). Rules, lane, place and board read it,
 * so that they agree.
 */

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').FloePlan} FloePlan */
/** @typedef {import('../contracts.js').Tip} Tip */

/** World units between two columns and between two rows. */
export const COLUMN = 1;
export const ROW = 1.2;
/** The water between two floes. */
const GAP = 0.6;
/** How high the sea stands. The top of the ice is at 0. */
export const WATER = -0.35;
/** Radians a floe leans to the side, and to the front or back. A finger that holds shows 0.42 of it. */
export const LEAN_SIDE = 0.17;
export const LEAN_DEEP = 0.13;
export const LEAN_HELD = 0.42;

/** Pip's small floes stand in front: their middle this far beyond the ice, and half their depth. */
const SEAT_OFF = 1.1;
const SEAT_DEEP = 0.6;
/** Half the width of the one floe, and of each of the two where he can walk. */
const SEAT_ONE = 1;
const SEAT_TWO = 0.8;

const sizeOf = (/** @type {Level} */ level) => [level.rows[0].length, level.rows.length];

/**
 * The middle of a spot, numbered row by row from the back left.
 * @param {Level} level @param {number} spot @returns {[number, number]} x and z
 */
export function spotAt(level, spot) {
  const [width, height] = sizeOf(level);
  const column = spot % width;
  const gap = level.floes ? (column < width / 2 ? -GAP / 2 : GAP / 2) : 0;
  return [(column - (width - 1) / 2) * COLUMN + gap, (Math.floor(spot / width) - (height - 1) / 2) * ROW];
}

/**
 * The turn of a floe that leans by `k` (0 to 1) the way of `tip`, about its middle: `rotation.x` and
 * `rotation.z` of its object, in Three's order XYZ.
 * @param {Tip} tip @param {number} [k] @returns {{ x: number, z: number }}
 */
export function leanOf(tip, k = 1) {
  const x = tip === 'front' ? LEAN_DEEP : tip === 'back' ? -LEAN_DEEP : 0;
  const z = tip === 'right' ? -LEAN_SIDE : tip === 'left' ? LEAN_SIDE : 0;
  return { x: x * k, z: z * k };
}

/** @param {Level} level @returns {FloePlan} */
export function planOf(level) {
  const [width, height] = sizeOf(level);
  const gap = level.floes ? GAP : 0;
  /** @type {[number, number]} */
  const half = [(width * COLUMN + gap) / 2, (height * ROW) / 2];
  const floes = level.floes
    ? [-1, 1].map((side) => ({ middle: (side * (width * COLUMN / 2 + gap)) / 2, half: (width * COLUMN) / 4 }))
    : [{ middle: 0, half: (width * COLUMN) / 2 }];

  // Where the sea side of a row matters, Pip moves to the side so that somebody can plunge in beside him.
  const out = (width * COLUMN) / 2 - 0.7;
  const z = half[1] + SEAT_OFF;
  const side = level.goal === 'right' ? 1 : level.goal === 'left' || level.four ? -1 : 0;
  /** @type {FloePlan['seats']} */
  const seats = level.pip ? { left: [-out, z], right: [out, z] } : { middle: [side * out, z] };
  const swimmers = level.rows.join('').replace(/[^rybgRYBG*]/g, '').length;
  return { half, seats, seat: [level.pip ? SEAT_TWO : SEAT_ONE, SEAT_DEEP], floes, water: WATER, swimmers };
}
