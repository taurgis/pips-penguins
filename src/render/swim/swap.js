/**
 * @file Two change places, from where a finger let go or from standing still: the one that was picked is
 * carried over the other, who walks under it, and comes down on its new spot. Or one comes back down on
 * its own. All of it is `carry.js`, run ahead, so that a plan knows how long it takes.
 */

import { between, carried, createGrip, landed, landGoal, stepCarry, tryGoal } from './carry.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('./carry.js').Grip} Grip */
/** @typedef {import('./carry.js').Goal} Goal */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Pose} Pose */

/** Pictures a second of a movement that is run ahead. */
const RATE = 60;
/** No movement takes longer: whatever goes wrong, it ends. */
const LONGEST_S = 4;
/** Seconds that one shows it would like to go to a spot where it cannot. */
const TRY_S = 0.42;

/**
 * @typedef {Object} Track
 * @property {number[]} ids who moves
 * @property {number} long seconds
 * @property {(t: number) => Grip} grip where they are, `t` seconds after its start
 * @property {(t: number) => Map<number, Pose>} poses everybody of `ids`, over floes that lie flat
 */

/** @param {Stage} stage @param {Grip} from left as it is @param {(t: number, grip: Grip) => Goal} goal @param {boolean} calm @returns {Track} */
function run(stage, from, goal, calm) {
  const grip = { ...from };
  const list = [{ ...grip }];
  for (let i = 1; i <= LONGEST_S * RATE; i += 1) {
    const now = goal(i / RATE, grip);
    stepCarry(stage, grip, now, 1 / RATE, calm);
    list.push({ ...grip });
    if (now.land && landed(grip)) break;
  }
  const ids = new Set(list.flatMap((one) => [one.id, ...(one.friend === null ? [] : [/** @type {number} */ (one.spots[one.friend])])]));
  const at = (/** @type {number} */ t) => {
    const n = Math.max(0, Math.min(list.length - 1, t * RATE));
    const i = Math.min(list.length - 2, Math.floor(n));
    return between(list[i], list[i + 1], n - i);
  };
  /** Who is not on the way yet, or not any more, stands on its own spot. */
  const home = [...ids].map((id) => /** @type {[number, Pose]} */ ([id, stage.standing(from.spots.indexOf(id))]));
  // everybody of one picture is asked for in turn
  let last = -1;
  let made = new Map(home);
  return {
    ids: [...ids],
    long: (list.length - 1) / RATE,
    grip: at,
    poses(t) {
      if (t !== last) made = new Map([...home, ...carried(stage, at(t), calm)]);
      last = t;
      return made;
    },
  };
}

/** The spot of who is lifted: the one that was picked, or whoever is there. */
const lifted = (/** @type {State} */ state, /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ picked) => {
  if (state.spots[a] === null) return b;
  if (state.spots[b] === null) return a;
  return picked === b ? b : a;
};

/**
 * @param {Stage} stage @param {State} state
 * @param {number} a @param {number} b two neighbouring spots, at least one with somebody
 * @param {{ picked?: number, from?: Grip|null, calm?: boolean }} [how] `picked`: the spot whose penguin is
 *   lifted over the other. `from`: where a finger let go of it
 * @returns {Track}
 */
export function planSwap(stage, state, a, b, { picked = a, from = null, calm = false } = {}) {
  const hero = from?.a ?? lifted(state, a, b, picked);
  const grip = from ?? createGrip(stage, state, hero);
  const goal = landGoal(stage, state, grip, hero === a ? b : a);
  return run(stage, grip, () => goal, calm);
}

/** A finger lets go, and nothing changes: back to its own spot. @param {Stage} stage @param {State} state @param {Grip} from @returns {Track} */
export function planBack(stage, state, from, calm = false) {
  const goal = landGoal(stage, state, from, from.a);
  return run(stage, from, () => goal, calm);
}

/** Without a finger: up, part of the way to `b`, and back. @param {Stage} stage @param {State} state @returns {Track} */
export function planTry(stage, state, /** @type {number} */ a, /** @type {number} */ b, calm = false) {
  const grip = createGrip(stage, state, a);
  const there = tryGoal(stage, grip, b);
  const back = landGoal(stage, state, grip, a);
  return run(stage, grip, (t) => (t < TRY_S ? there : back), calm);
}
