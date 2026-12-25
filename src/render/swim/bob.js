/**
 * @file How a floe moves on the water during a turn. Those who dive push it down; it answers a moment
 * later, swings past where it will hang, and finds the balance of those who are left. In calm motion it
 * only goes there.
 */

import { PAST, ease, mixLean, press, swing } from './pose.js';

/** @typedef {import('../../contracts.js').Lean} Lean */

/** Seconds in which a floe tips, and comes level again in calm motion. */
export const LEAN_S = 0.6;
export const LEVEL_S = 0.4;
/** How long after the push-off the floe answers. */
export const ANSWER = 0.1;
/** The push of those who take off, as a share of a full lean, and how far down it takes the floe. */
const PRESS = 0.22;
const BOB = 0.05;
/** What it holds of a full lean while they slide. */
const HOLDS = 0.88;

/** A floe that nobody slides on, `t` seconds after it set off from `was` to its rest `after`.
 *  @param {Lean} was @param {Lean} after @param {number} t @param {boolean} calm @returns {Lean} */
export function settling(was, after, t, calm) {
  if (calm) return mixLean(was, after, ease(t / LEVEL_S));
  const lean = mixLean(was, after, swing(t - ANSWER));
  return { ...lean, y: (lean.y ?? 0) - BOB * press(t) };
}

/**
 * A floe in a turn where somebody slides, `t` seconds after it set off.
 * @param {{ was: Lean, after: Lean, full: Lean|null, t: number, slid: number, calm: boolean }} how `was`: how it
 *   would lie now without this. `full`: a full lean to the side that they slide to, null where nobody does.
 *   `slid`: when the slide is over
 * @returns {Lean}
 */
export function sliding({ was, after, full, t, slid, calm }) {
  // all the way over while they slide, then back to where the weight is
  if (calm) {
    if (!full) return mixLean(was, after, ease(t / LEAN_S));
    return mixLean(mixLean(was, { ...full, y: after.y }, ease(t / LEAN_S)), after, ease((t - slid) / LEVEL_S));
  }
  if (!full) return mixLean(was, after, swing(t));
  const axis = full.z ? 'z' : 'x';
  const held = { x: full.x * HOLDS, z: full.z * HOLDS, y: after.y };
  // past where it hangs, but never further than a full lean
  const room = Math.abs(full[axis]) * (1 - HOLDS) / Math.max(0.01, Math.abs(held[axis] - was[axis]));
  const over = mixLean(was, held, swing(t - ANSWER, Math.min(PAST, room)));
  const rest = mixLean(over, after, swing(t - slid));
  const down = press(t);
  return { x: rest.x - full.x * PRESS * down, z: rest.z - full.z * PRESS * down, y: (rest.y ?? 0) - BOB * down };
}
