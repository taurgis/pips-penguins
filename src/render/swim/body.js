/**
 * @file How big everybody is: each figure as a string of balls `[x, y, z, radius]` in its own space,
 * the feet at 0, y up, looking along +z. This is the size that the figures of `render/figures/` are
 * drawn to, and what the gap test measures (contracts.js, `Pose` and `Balls`). Numbers only.
 */

/** @typedef {import('../../contracts.js').Balls} Balls */
/** @typedef {import('../../contracts.js').Figure} Figure */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {[number, number, number, number]} Ball */

/** Body, flippers (also when spread in flight or on the ice) and feet of a penguin. @type {Balls} */
const PENGUIN = [
  [0, 0.2, 0, 0.29], [0, 0.4, 0, 0.31], [0, 0.6, 0, 0.28],
  [0.36, 0.34, 0, 0.1], [-0.36, 0.34, 0, 0.1], [0.37, 0.2, 0, 0.09], [-0.37, 0.2, 0, 0.09],
  // the stroke of a flipper, forward and back
  [0.33, 0.3, 0.14, 0.09], [-0.33, 0.3, 0.14, 0.09], [0.33, 0.3, -0.14, 0.09], [-0.33, 0.3, -0.14, 0.09],
  [0.13, 0.05, 0.12, 0.1], [-0.13, 0.05, 0.12, 0.1],
];

/** What a hat adds. The muffs are the widest thing, the party hat the highest. @type {Record<string, Balls>} */
const HATS = {
  bobble: [[0, 0.8, 0, 0.26], [0, 1, 0, 0.12]],
  party: [[0, 0.9, 0, 0.17], [0, 1.08, 0, 0.1], [0, 1.22, 0, 0.07]],
  muffs: [[0.33, 0.63, 0, 0.13], [-0.33, 0.63, 0, 0.13], [0, 0.85, 0, 0.12]],
  top: [[0.15, 0.79, 0, 0.15], [-0.15, 0.79, 0, 0.15], [0, 0.95, 0, 0.21], [0, 1.02, 0, 0.17]],
  rainbow: [[0, 0.8, 0, 0.24], [0, 0.94, 0, 0.1]],
};

/** A sea elephant lies down: inside one spot, so no wider than 0.48 to each side. @type {Balls} */
const ELEPHANT = [
  [0, 0.34, -0.12, 0.42], [0, 0.56, 0.12, 0.33], [0, 0.45, 0.38, 0.14],
  [0.34, 0.14, 0.2, 0.14], [-0.34, 0.14, 0.2, 0.14], [0.12, 0.12, -0.46, 0.12], [-0.12, 0.12, -0.46, 0.12],
];

/** The basket with fish. @type {Balls} */
const BASKET = [[0, 0.2, 0, 0.34], [0, 0.45, 0, 0.26], [0, 0.6, 0, 0.14]];

/** A frozen penguin in its cube of 0.84 wide, 1.02 high and 0.78 deep. @type {Balls} */
const CUBE = [[0, 0.3, 0, 0.42], [0, 0.66, 0, 0.42]];

/** An ice block that stays. @type {Balls} */
export const BLOCK = [[0, 0.22, 0, 0.42], [0, 0.55, 0, 0.36], [-0.14, 0.8, -0.06, 0.18]];

/** Pip sitting or standing on his small floe: about 1.55 high. @type {Balls} */
export const PIP = [[0, 0.35, 0, 0.5], [0, 0.8, 0, 0.38], [0, 1.2, 0, 0.4]];

/** @param {Figure} figure @param {boolean} [frozen] @returns {Balls} */
export function ballsOf(figure, frozen = false) {
  if (figure.kind === 'elephant') return ELEPHANT;
  if (figure.kind === 'basket') return BASKET;
  const body = [...PENGUIN, ...(HATS[figure.hat ?? ''] ?? [])];
  return frozen ? [...body, ...CUBE] : body;
}
