/**
 * @file A penguin held halfway and what `peek` says about it: the two move towards each other as far
 * as the finger, rings show who would jump and the floe already leans a little. Letting go puts them
 * down again, and a swap that follows at once goes on from where the finger was.
 */

import { leanOf, LEAN_HELD } from '../../shared/floe.js';
import { planSwap } from '../swim/index.js';
import { smooth, toward } from './motion.js';
import { onLean } from './picture.js';

/** @typedef {import('../../contracts.js').Peek} Peek */
/** @typedef {import('../../contracts.js').Spot} Spot */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../swim/stage.js').Stage} Stage */

/** From this far along the way the rings and the lean show (docs/design.md section 5). */
export const SHOW_AT = 1 / 3;
/** Seconds back down. */
const BACK_S = 0.18;
/** How fast a floe follows what the finger shows. */
const LEAN_RATE = 14;

export function createHold() {
  /** @type {{ a: Spot, b: Spot, k: number, from: number, peek: Peek|null,
   *            swap: ReturnType<typeof planSwap>, up: boolean, t: number }|null} */
  let held = null;
  /** The floes as they lean for the finger, and coming back. @type {{ x: number, z: number }[]} */
  let leans = [];

  /** Who would jump, while the finger is far enough. @returns {Extract<Peek, { ok: true }>|null} */
  const shows = () => (held?.up && held.peek?.ok && held.k >= SHOW_AT ? held.peek : null);

  return {
    /** A new level. @param {number} floes */
    clear(floes = leans.length) {
      held = null;
      leans = Array.from({ length: floes }, () => ({ x: 0, z: 0 }));
    },
    get leans() { return leans; },
    get busy() { return held !== null || leans.some((lean) => Math.abs(lean.x) + Math.abs(lean.z) > 0.002); },
    /** The finger is at `k` on the way from `a` to `b`.
     *  @param {Stage} stage @param {State} state @param {Spot} a @param {Spot} b @param {number} k @param {Peek} peek */
    hold(stage, state, a, b, k, peek) {
      if (!held || held.a !== a || held.b !== b) held = { a, b, k, from: k, peek, swap: planSwap(stage, state, a, b, a), up: true, t: 0 };
      Object.assign(held, { k, from: k, peek, up: true, t: 0 });
    },
    /** Let go: they go back. */
    let() {
      if (held) Object.assign(held, { up: false, t: 0 });
    },
    /** A swap or a refusal takes over: how far the two were, or null when they were not held. */
    take(/** @type {Spot} */ a, /** @type {Spot} */ b) {
      const mine = held && ((held.a === a && held.b === b) || (held.a === b && held.b === a));
      const found = mine ? { picked: held.a, k: held.from } : null;
      held = null;
      return found;
    },
    drop() {
      held = null;
    },
    /** @param {Stage} stage @param {number} dt @param {boolean} calm */
    update(stage, dt, calm) {
      if (held && !held.up) {
        held.t += dt;
        held.k = held.from * (1 - smooth(held.t / BACK_S));
        if (held.t >= BACK_S) held = null;
      }
      const found = shows();
      leans.forEach((lean, floe) => {
        const goal = found ? leanOf(found.tips[floe], LEAN_HELD, stage.plan.floes[floe].half) : { x: 0, z: 0 };
        lean.x = calm ? goal.x : toward(lean.x, goal.x, LEAN_RATE, dt);
        lean.z = calm ? goal.z : toward(lean.z, goal.z, LEAN_RATE, dt);
      });
    },
    /** The two that are held, laid over the picture. @param {Stage} stage @param {import('./picture.js').Picture} out */
    apply(stage, out) {
      if (!held) return;
      const { swap } = held;
      for (const id of swap.ids) {
        const local = swap.at(id, held.k);
        const spot = out.poses.get(id);
        if (!spot) continue;
        // across the water between two floes they are in the world already
        const floe = stage.floeOf(Math.abs(spot.x - stage.ground(held.a)[0]) < 0.5 ? held.a : held.b);
        out.poses.set(id, swap.across ? local : onLean(stage, local, floe, out.leans));
      }
    },
    /** @returns {Spot[]} the spots whose penguins would jump */
    get out() { return shows()?.out ?? []; },
    /** Where the finger is between the two spots, or null. @param {Stage} stage @returns {[number, number]|null} */
    at(stage) {
      if (!held?.up) return null;
      const [ax, az] = stage.ground(held.a);
      const [bx, bz] = stage.ground(held.b);
      return [ax + (bx - ax) * held.k, az + (bz - az) * held.k];
    },
  };
}
