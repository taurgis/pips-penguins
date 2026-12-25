/**
 * @file Keeping one's balance while a floe leans: flippers flapping and a lean into the slope, not
 * everybody at the same moment. Who slips and falls is in `slip.js`. In calm motion there is neither.
 */

import { ease } from './pose.js';

/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {{ x: number, z: number }} Lean */

/** Seconds the floe leans before anybody slides: time to fight for balance. */
export const HOLD_S = 0.3;
/**
 * How far into the slope they lean: 1 is bolt upright while the floe is not. Sideways less, and all
 * at once: two that stand side by side have hardly any room between them.
 */
const AGAINST = 1.15;
const SIDEWAYS = 0.55;
/** How far they rock to and fro while they fight for it: rows leave room for that, neighbours not. */
const ROCK = 0.13;
/** Those who stay lean into the slope this long, so that they are upright when a slider arrives. */
const STAY_S = 0.5;

/** A number from 0 to 1 that is always the same for the same two. */
export const chance = (/** @type {number} */ a, /** @type {number} */ b) => {
  const v = Math.sin(a * 91.7 + b * 47.3 + 11.1) * 24634.6345;
  return v - Math.floor(v);
};

/** To and fro, each at its own beat. */
const rocking = (/** @type {number} */ t, /** @type {number} */ id) => Math.sin(t * (8 + chance(id, 3) * 3) + chance(id, 4) * 6.3) * ROCK;

/**
 * The same pose as of one who fights for balance.
 * @param {Pose} pose on a floe, in its coordinates
 * @param {Lean} lean of the floe now
 * @param {number} into how much of the lean to the front or back into the slope, 0 to 1
 * @param {number} aside the same sideways
 * @param {number} flap how hard the flippers go, 0 to 1
 * @param {number} rock a little forward or back on top of it
 * @returns {Pose}
 */
function fighting(pose, lean, into, aside, flap, rock) {
  if (pose.how !== 'stand' || (into <= 0 && aside <= 0 && flap <= 0)) return pose;
  const [pitch, roll] = pose.tilt ?? [0, 0];
  return {
    ...pose,
    tilt: [pitch - lean.x * AGAINST * into + rock * flap, roll - lean.z * SIDEWAYS * aside],
    wobble: flap,
  };
}

/**
 * Somebody who slides: it fights until its own start, then flops down as `pose` says.
 * @param {(t: number) => Pose} pose @param {number} start when it gives in @param {number} id
 * @param {(t: number) => Lean} lean
 * @returns {(t: number) => Pose}
 */
export function teetering(pose, start, id, lean) {
  const late = chance(id, 1) * 0.05;
  return (t) => {
    const coming = ease((t - late) / 0.2);
    const going = 1 - ease((t - start) / 0.2);
    const flap = coming * (1 - ease((t - start - 0.06) / 0.24));
    return fighting(pose(t), lean(t), coming * going, ease(t / 0.22) * going, flap, rocking(t, id));
  };
}

/**
 * Somebody who stays where it is while the floe leans.
 * @param {Pose} standing @param {number} end when the floe is level again @param {number} id
 * @param {(t: number) => Lean} lean
 * @returns {(t: number) => Pose}
 */
export function staying(standing, end, id, lean) {
  const late = chance(id, 1) * 0.07;
  const hard = 0.65 + chance(id, 2) * 0.35;
  return (t) => {
    const coming = ease((t - late) / 0.2);
    const going = 1 - ease((t - STAY_S) / 0.3);
    const flap = coming * hard * (1 - ease((t - end + 0.3) / 0.3));
    return fighting(standing, lean(t), coming * going, ease(t / 0.22) * going, flap, rocking(t, id));
  };
}
