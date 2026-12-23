/**
 * @file Two change places: the one that was picked is lifted over the other, and they pass with a
 * little air between them in depth too. A step to an empty spot is a small hop. `at(k)` is a pure
 * function of how far it has gone, so a finger that holds halfway is the same movement.
 */

import { ease, mix, stand } from './pose.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('../../contracts.js').Pose} Pose */

/** High enough to pass over a party hat. */
const OVER = 1.45;
const HOP = 0.28;
/** Seconds a swap takes, and in calm motion. */
export const SWAP_S = 0.36;
export const SWAP_CALM_S = 0.3;

/**
 * @param {Stage} stage @param {import('../../contracts.js').State} state
 * @param {number} a @param {number} b two neighbouring spots, at least one with somebody
 * @param {number} [picked] the spot whose penguin is lifted over the other
 * @returns {{ ids: number[], at: (id: number, k: number) => Pose, across: boolean }} `across`: from one floe
 *   to the other; those two are in the world, not on a floe
 */
export function planSwap(stage, state, a, b, picked = a) {
  const [one, two] = [state.spots[a], state.spots[b]];
  const both = one !== null && two !== null;
  const hero = both ? (picked === b ? two : one) : null;
  const spotOf = new Map();
  if (one !== null) spotOf.set(one, [a, b]);
  if (two !== null) spotOf.set(two, [b, a]);

  // across the water between two floes both go through the air, and no lean of a floe moves them
  const across = stage.floeOf(a) !== stage.floeOf(b);

  function at(/** @type {number} */ id, /** @type {number} */ k) {
    const [from, to] = spotOf.get(id);
    const [x0, z0] = stage.ground(from);
    const [x1, z1] = stage.ground(to);
    // One goes up first, then they pass, then it comes down.
    const e = both ? ease((k - 0.2) / 0.6) : ease(k);
    const lifted = id === hero;
    const hop = both && !across ? 0 : HOP * Math.sin(Math.PI * ease(k));
    const y = lifted ? (OVER + (across ? HOP : 0)) * ease(Math.min(1, k / 0.3, (1 - k) / 0.3)) : hop;
    // They step aside in depth as they pass: across for one behind the other.
    const aside = both ? (lifted ? 0.12 : -0.12) * Math.sin(Math.PI * e) : 0;
    const acrossX = Math.abs(x1 - x0) > 0.01;
    return stand({
      x: mix(x0, x1, e) + (acrossX ? 0 : aside),
      y,
      z: mix(z0, z1, e) + (acrossX ? aside : 0),
      tilt: [0, lifted ? Math.sin(k * Math.PI * 3) * 0.1 : 0],
      how: lifted && y > 0 ? 'held' : 'stand',
      k: lifted ? Math.min(1, y / OVER) : 0,
    });
  }
  return { ids: [...spotOf.keys()], at, across };
}
