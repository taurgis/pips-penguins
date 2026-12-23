/** @file The curves of the board's own small movements. The moves of the figures themselves are in
 *  `render/swim/`. */

export const clamp01 = (/** @type {number} */ k) => Math.min(1, Math.max(0, k));
export const smooth = (/** @type {number} */ k) => { const q = clamp01(k); return q * q * (3 - 2 * q); };
/** `from` closes in on `to`, `rate` times a second. */
export const toward = (/** @type {number} */ from, /** @type {number} */ to, /** @type {number} */ rate, /** @type {number} */ dt) =>
  from + (to - from) * Math.min(1, 1 - Math.exp(-rate * dt));
