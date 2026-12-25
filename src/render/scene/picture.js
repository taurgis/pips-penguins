/**
 * @file One picture of a state at rest: where everybody is, with the floes as they lean. It has no
 * memory of its own: the standing come from the state, the swimmers from `render/swim/`, and what
 * moves is laid over it afterwards (`frame.js`).
 */

import { onFloe } from '../swim/pose.js';

/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../swim/stage.js').Stage} Stage */
/** @typedef {ReturnType<typeof import('../swim/pool.js').createSwim>} Swim */

/** What the board draws of one moment. `poses`: by the number of the figure, null when it cannot be
 *  seen. `leans`: for each floe `rotation.x` and `rotation.z`. `ice`: who is in a cube.
 *  @typedef {{ poses: Map<number, Pose|null>, leans: import('../../contracts.js').Lean[], ice: number[] }} Picture */

export const FLAT = Object.freeze({ x: 0, y: 0, z: 0 });

/** A pose that stands on floe `floe`, seen from the world. @param {Stage} stage */
export const onLean = (stage, /** @type {Pose} */ pose, /** @type {number} */ floe, leans) =>
  onFloe(pose, leans[floe] ?? FLAT, stage.plan.floes[floe].middle);

/**
 * @param {Stage} stage @param {State} state @param {Swim} swim @param {number} t
 * @param {import('../../contracts.js').Lean[]} leans
 * @returns {Picture}
 */
export function paint(stage, state, swim, t, leans) {
  const spots = stage.spotsOf(state);
  /** @type {Picture['poses']} */
  const poses = new Map();
  for (let id = 0; id < stage.crew.length; id += 1) {
    const spot = spots.get(id);
    if (spot === undefined) poses.set(id, swim.pose(id, t));
    else poses.set(id, onLean(stage, stage.standing(spot), stage.floeOf(spot), leans));
  }
  return { poses, leans, ice: state.ice };
}
