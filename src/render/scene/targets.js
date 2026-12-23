/**
 * @file Where a finger can land, and what it landed on: the nearest spot within reach, so that it
 * never has to aim, or Pip.
 */

import { holdingSpot } from '../swim/stage.js';
import { AIM } from './fit.js';

/** @typedef {import('../../contracts.js').Target} Target */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../swim/stage.js').Stage} Stage */

/** Within so much of a step counts (docs/architecture.md section 5). */
const REACH = 0.62;
/** Rows are this much further apart than columns. */
const DEEP = 1.2;
/** Pip's middle above the ice, and how far round it he is found, in steps. */
const PIP_MIDDLE = 0.75;
const PIP_REACH = 0.8;

/**
 * @param {Object} deps
 * @param {() => Stage|null} deps.stage @param {() => State|null} deps.state
 * @param {ReturnType<typeof import('./fit.js').createFit>} deps.fit
 */
export function createTargets({ stage, state, fit }) {
  /** Where Pip is, or the floe he can go to. While he holds a floe he is at the corner of his own.
   *  @param {Stage} here @param {string|null} side */
  function seatOf(here, side) {
    const at = state()?.pip;
    if (here.level.pip && at && (side ?? at) === at) return holdingSpot(here.plan, at);
    return here.plan.seats[side ?? at ?? 'middle'] ?? here.plan.seats.middle
      ?? here.plan.seats.left ?? [0, here.plan.half[1] + 1];
  }

  /** [x, z] of a spot or of Pip, with its floe flat. @param {Target} what @returns {[number, number]} */
  function spot(what) {
    const here = stage();
    if (!here) return [0, 0];
    return 'spot' in what ? here.ground(what.spot) : seatOf(here, what.pip);
  }

  return {
    spot,
    /** @param {Target} what the point of the screen that a finger would touch */
    screenOf(what) {
      const [x, z] = spot(what);
      return fit.toScreen(x, 'spot' in what ? AIM : PIP_MIDDLE, z);
    },
    /** @returns {Target|null} */
    at(x, y) {
      const here = stage();
      if (!here || !state()) return null;
      const point = fit.toFloe(x, y);
      if (!point) return null;
      /** @type {Target|null} */
      let best = null;
      let near = REACH;
      const floor = here.level.floor?.join('') ?? '';
      for (let i = 0; i < here.floe.size; i += 1) {
        if (floor[i] === 'x') continue;
        const [sx, sz] = here.ground(i);
        const off = Math.hypot(point[0] - sx, (point[1] - sz) / DEEP);
        if (off < near) [best, near] = [{ spot: i }, off];
      }
      const step = fit.step;
      const at = state()?.pip;
      /** @type {[string, [number, number]][]} his floes, and the corner that he leans from */
      const seats = Object.entries(here.plan.seats);
      if (here.level.pip && at) seats.push([at, holdingSpot(here.plan, at)]);
      for (const [side, [px, pz]] of seats) {
        const middle = fit.toScreen(px, PIP_MIDDLE, pz);
        const off = Math.hypot(x - middle.x, y - middle.y) / step;
        if (off < (best ? near : PIP_REACH)) {
          [best, near] = [{ pip: side === 'middle' ? null : /** @type {import('../../contracts.js').Side} */ (side) }, off];
        }
      }
      return best;
    },
  };
}
