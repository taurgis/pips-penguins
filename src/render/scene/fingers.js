/**
 * @file What one finger picks, and what is seen of what cannot be done: where it would make no row the
 * penguin goes part of the way and back, a frozen one or a heavy one shivers. It never decides what is
 * allowed.
 */

import { lay, planBack, planTry } from '../swim/index.js';
import { clamp01 } from './motion.js';

/** @typedef {import('../../contracts.js').Spot} Spot */
/** @typedef {import('../../contracts.js').Why} Why */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../swim/stage.js').Stage} Stage */

const SHIVER_S = 0.4;
/** Small: two neighbours have little more than this between them. */
const SHIVER = 0.028;
const FLASH_S = 0.6;
/** How eager one that is picked looks: flippers out, on its toes. */
const EAGER = 0.55;

export function createFingers() {
  /** @type {Spot|null} */
  let picked = null;
  /** The penguin picked last: it is the one that is lifted over the other. @type {Spot|null} */
  let last = null;
  /** `shivers`: the one on `spot` does. @type {{ t: number, long: number, spot: Spot, shivers: boolean,
   *            way: import('../swim/swap.js').Track|null }|null} */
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
     * @param {import('../swim/carry.js').Grip|null} from where the finger let go of the one it carried
     * @param {boolean} calm
     */
    refuse(stage, state, { a, b, why }, from, calm) {
      const tried = b !== undefined && (why === 'row' || why === 'same');
      // the one that cannot move shivers; with a hole or a block, the penguin beside it
      const stuck = (/** @type {Spot} */ spot) => {
        const id = state.spots[spot];
        return id !== null && (why === 'frozen' ? state.ice.includes(id) : stage.crew[id].kind === why);
      };
      const spot = b === undefined || stuck(a) || state.spots[b] === null ? a : stuck(b) ? b : a;
      const way = from && !from.stuck ? planBack(stage, state, from, calm)
        : tried && state.spots[a] !== null && !calm ? planTry(stage, state, a, b) : null;
      shake = { t: 0, long: Math.max(way?.long ?? 0, tried ? 0 : SHIVER_S, calm ? FLASH_S : 0), spot, shivers: !tried, way };
    },
    /** @param {number} dt */
    update(dt) {
      if (!shake) return;
      shake.t += dt;
      if (shake.t >= shake.long) shake = null;
    },
    /** @param {Stage} stage @param {State} state @param {import('./picture.js').Picture} out @param {boolean} calm */
    apply(stage, state, out, calm) {
      const chosen = picked === null ? null : state.spots[picked];
      const ready = chosen === null ? null : out.poses.get(chosen);
      if (chosen !== null && ready?.how === 'stand') out.poses.set(chosen, { ...ready, how: 'held', k: EAGER });
      if (!shake) return;
      const { spot, shivers, way, t } = shake;
      if (way && t < way.long) for (const [id, pose] of way.poses(t)) out.poses.set(id, lay(stage, pose, out.leans));
      const id = state.spots[spot];
      const pose = id === null ? null : out.poses.get(id);
      if (!shivers || calm || id === null || !pose || pose.y > 0.2) return;
      const q = clamp01(t / SHIVER_S);
      out.poses.set(id, { ...pose, x: pose.x + Math.sin(q * Math.PI * 6) * SHIVER * (1 - q) });
    },
  };
}
