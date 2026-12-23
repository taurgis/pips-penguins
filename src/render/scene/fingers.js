/**
 * @file What one finger picks, and the small shake of what cannot be done: two that make no row go
 * part of the way and back, a frozen one or a heavy one shivers. It never decides what is allowed.
 */

import { planSwap } from '../swim/index.js';
import { clamp01, smooth } from './motion.js';
import { onLean } from './picture.js';

/** @typedef {import('../../contracts.js').Spot} Spot */
/** @typedef {import('../../contracts.js').Why} Why */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../swim/stage.js').Stage} Stage */

/** How far two that make no row go towards each other. */
const TRY = 0.45;
const TRY_S = 0.42;
const SHIVER_S = 0.4;
/** Small: two neighbours have little more than this between them. */
const SHIVER = 0.028;
const FLASH_S = 0.6;

export function createFingers() {
  /** @type {Spot|null} */
  let picked = null;
  /** The penguin picked last: it is the one that is lifted over the other. @type {Spot|null} */
  let last = null;
  /** @type {{ t: number, long: number, spot: Spot, from: number,
   *            swap: ReturnType<typeof planSwap>|null }|null} */
  let shake = null;

  return {
    get picked() { return picked; },
    get last() { return last; },
    get busy() { return shake !== null; },
    /** Without a movement, a ring shows what would not move. */
    flash(/** @type {boolean} */ calm) { return calm ? shake?.spot ?? null : null; },
    clear() {
      picked = null;
      last = null;
      shake = null;
    },
    /** @param {Spot|null} spot */
    pick(spot) {
      picked = spot;
      if (spot !== null) last = spot;
    },
    /**
     * @param {Stage} stage @param {State} state @param {{ a: Spot, b?: Spot, why: Why }} what
     * @param {number} [from] how far the finger had taken them
     */
    refuse(stage, state, { a, b, why }, from = 0) {
      const tried = b !== undefined && (why === 'row' || why === 'same');
      // the one that cannot move shivers; with a hole or a block, the penguin beside it
      const stuck = (/** @type {Spot} */ spot) => {
        const id = state.spots[spot];
        return id !== null && (why === 'frozen' ? state.ice.includes(id) : stage.crew[id].kind === why);
      };
      const spot = b === undefined || stuck(a) || state.spots[b] === null ? a : stuck(b) ? b : a;
      shake = {
        t: 0, long: tried ? TRY_S : SHIVER_S, spot, from,
        swap: tried ? planSwap(stage, state, a, b, a) : null,
      };
    },
    /** @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      if (!shake) return;
      shake.t += dt;
      if (shake.t >= (calm ? FLASH_S : shake.long)) shake = null;
    },
    /** @param {Stage} stage @param {State} state @param {import('./picture.js').Picture} out @param {boolean} calm */
    apply(stage, state, out, calm) {
      if (!shake || calm) return;
      const { swap, spot, from, t, long } = shake;
      const q = clamp01(t / long);
      if (swap) {
        // from where the finger left them, or out and back
        const k = from > 0.15 ? from * (1 - smooth(q)) : Math.max(from * (1 - q), TRY * Math.sin(Math.PI * q));
        const spots = stage.spotsOf(state);
        for (const id of swap.ids) {
          const local = swap.at(id, k);
          out.poses.set(id, swap.across ? local : onLean(stage, local, stage.floeOf(/** @type {Spot} */ (spots.get(id))), out.leans));
        }
        return;
      }
      const id = state.spots[spot];
      const pose = id === null ? null : out.poses.get(id);
      if (id !== null && pose) out.poses.set(id, { ...pose, x: pose.x + Math.sin(q * Math.PI * 6) * SHIVER * (1 - q) });
    },
  };
}
