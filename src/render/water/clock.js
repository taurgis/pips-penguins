/**
 * @file The two clocks of the water, as uniforms that the shaders of the sea and
 * of everything that bobs on it share. `sway` moves what only sways: waves, foam,
 * drifting floes. It stands still in calm motion. `now` tells what happens, such
 * as the age of a ring, and always goes on.
 */

/** Seconds of swaying so far. */
export const sway = { value: 0 };
/** Seconds since the first picture. */
export const now = { value: 0 };

/** A day of waves, after which the clock starts again without being seen. */
const LOOP = 2000 * Math.PI;

/** @param {number} dt seconds @param {boolean} calm calm motion */
export function tick(dt, calm) {
  now.value += dt;
  if (!calm) sway.value = (sway.value + dt) % LOOP;
}
