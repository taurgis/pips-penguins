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
/** Radians a floe leans to the side, and to the front or back. A finger that holds shows 0.42 of it.
 *  A wide floe leans less, so that its outer spots stay out of the sea. */
export const LEAN_SIDE = 0.23;
export const LEAN_DEEP = 0.175;
export const LEAN_HELD = 0.42;
/** As far down as the outermost spot of a leaning floe goes. */
const DIP = 0.36;
/** A floe at rest stays down on its heavier side: this much of a lean when that side weighs six more
 *  or more (penguins times columns from the middle), and less for less. */
const REST = 0.5;

/** Pip's small floes stand in front: their middle this far beyond the ice, and half their depth. */
const SEAT_OFF = 1.1;
const SEAT_DEEP = 0.6;
/** Half the width of the one floe, and of each of the two where he can walk. */
const SEAT_ONE = 0.85;
const SEAT_TWO = 0.8;
/** Where he holds a floe he stands this far outwards of the middle of his small floe. */
export const HOLD_OUT = 0.3;
/** And this far in front of the floe he holds. */
export const HOLD_FRONT = 1.02;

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
 * @param {Tip} tip @param {number} [k] @param {number} [half] half the width of the floe
 * @returns {{ x: number, z: number }}
 */
export function leanOf(tip, k = 1, half = 0) {
  const side = half > COLUMN ? Math.min(LEAN_SIDE, DIP / (half - COLUMN / 2)) : LEAN_SIDE;
  const x = tip === 'front' ? LEAN_DEEP : tip === 'back' ? -LEAN_DEEP : 0;
  const z = tip === 'right' ? -side : tip === 'left' ? side : 0;
  return { x: x * k, z: z * k };
}

/**
 * How a floe lies at rest when the side of `tip` weighs `more` more (penguins times columns from the middle).
 * @param {Tip} tip @param {number} more @param {number} [half] half the width of the floe
 */
export const restLean = (tip, more, half = 0) => leanOf(tip, REST * Math.min(1, 0.4 + 0.6 * (more / 6)), half);
/** World units a floe comes up when everybody is gone. */
export const RISE = 0.1;

/** On a phone the lane keeps closer to the sides of the ice, so that the camera can come nearer: from
 *  the side of the ice to the middle of the lane. Less would let a swimmer touch a floe that leans. */
const NEAR_ASIDE = 0.7;
/** Where Pip's floes stick out at the side, the near lane stays this far from their outer edge. */
const SEAT_CLEAR = 0.65;

/**
 * @param {Level} level
 * @param {boolean} [near] the swimmers keep close to the sides, for a narrow screen
 * @returns {FloePlan}
 */
export function planOf(level, near = false) {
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
  const seat = /** @type {[number, number]} */ ([level.pip ? SEAT_TWO : SEAT_ONE, SEAT_DEEP]);
  const reach = Math.max(...Object.values(seats).map(([x]) => Math.abs(x))) + seat[0];
  const aside = near ? { aside: Math.max(NEAR_ASIDE, reach + SEAT_CLEAR - half[0]) } : {};
  return { half, seats, seat, floes, water: WATER, swimmers, ...aside };
}
