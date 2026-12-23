/**
 * @file How a new level comes in: its floe rises out of the sea with everybody on it, within 0.45
 * seconds. A step back has its own way, which `render/swim/` plans (`planGlide`).
 */

import { smooth } from './motion.js';

export const ARRIVE_S = 0.42;
const DEEP = 0.9;

export function createGlide() {
  /** @type {number|null} seconds since the level came in */
  let t = null;

  return {
    get busy() { return t !== null; },
    stop() {
      t = null;
    },
    arrive() {
      t = 0;
    },
    /** How far under the floe still is. @param {number} dt */
    update(dt) {
      if (t === null) return 0;
      t += dt;
      if (t >= ARRIVE_S) t = null;
      return this.depth;
    },
    get depth() { return t === null ? 0 : -DEEP * (1 - smooth(t / ARRIVE_S)); },
  };
}
