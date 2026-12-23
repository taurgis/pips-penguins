/**
 * @file How big the floe of a level is in world units, where its spots are and
 * where Pip can stand (contracts.js, `FloePlan`). Rules, lane, place and board
 * read it, so that they agree. A first version from package A0; package SW owns
 * it (docs/plan.md).
 */

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').FloePlan} FloePlan */

/** World units between two columns and between two rows. */
export const COLUMN = 1;
export const ROW = 1.2;
/** The water between two floes, and Pip's distance from the big one. */
const GAP = 0.6;
const BESIDE = 0.75;
/** How high the sea stands. */
const WATER = -0.35;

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

/** @param {Level} level @returns {FloePlan} */
export function planOf(level) {
  const [width, height] = sizeOf(level);
  const gap = level.floes ? GAP : 0;
  /** @type {[number, number]} */
  const half = [(width * COLUMN + gap) / 2, (height * ROW) / 2];
  const floes = level.floes
    ? [-1, 1].map((side) => ({ middle: (side * (width * COLUMN / 2 + gap)) / 2, half: (width * COLUMN) / 4 }))
    : [{ middle: 0, half: (width * COLUMN) / 2 }];
  /** @type {FloePlan['seats']} */
  const seats = level.pip
    ? { left: [-half[0] - BESIDE, 0], right: [half[0] + BESIDE, 0] }
    : { middle: [0, half[1] + BESIDE] };
  return { half, seats, floes, water: WATER };
}
