/**
 * @file What of a level stands still while the figures move: where the spots are, the floes of ice,
 * the blocks, Pip on his floe, and the balls of everybody. The planners and the gap test read it.
 */

import { codesOf, crewOf, readLevel } from '../../core/board.js';
import { restOf } from '../../core/tip.js';
import { start } from '../../core/rules.js';
import { HOLD_FRONT, HOLD_OUT, LEAN_HELD, RISE, leanOf, planOf, restLean, spotAt } from '../../shared/floe.js';
import { createLane } from '../../shared/lane.js';
import { BLOCK, PIP, ballsOf } from './body.js';
import { bodyOf } from './gap.js';
import { placed, stand } from './pose.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('./gap.js').Box} Box */
/** @typedef {import('../../contracts.js').Peek} Peek */
/** @typedef {import('../../contracts.js').Lean} Lean */

/** Where Pip is while he holds a floe: on the corner of his small floe that is nearest the ice,
 *  `HOLD_OUT` outwards of its middle, and `HOLD_FRONT` in front of the floe he holds. */
/** He is turned to the floe: this many radians from facing the front, away from the side he is on. */
export const HOLD_TURN = 2.62;
/** Leaning on the edge he reaches forward, over the floe. @type {import('../../contracts.js').Balls} */
const LEANING = [[0, 0.4, -0.06, 0.48], [0, 0.68, 0.23, 0.39], [0, 0.86, 0.36, 0.37]];

/** @param {{ half: [number, number], seats: Record<string, [number, number]> }} plan @param {string} side @returns {[number, number]} x and z */
export const holdingSpot = (plan, side) => [plan.seats[side][0] + (side === 'left' ? -HOLD_OUT : HOLD_OUT), plan.half[1] + HOLD_FRONT];

/** A floe that leans for the finger the way it already lies goes so much further than it would from flat. */
const FURTHER = 1.7;

/** @param {Level} level @param {boolean} [near] the lane keeps close to the sides (shared/floe.js) */
export function stageOf(level, near = false) {
  const plan = planOf(level, near);
  const floe = readLevel(level);
  const crew = crewOf(level);
  const [hx, hz] = plan.half;
  /** @type {Box[]} */
  const ice = plan.floes.map(({ middle, half }, i) => ({
    name: `floe${i}`, x0: middle - (level.floes ? half : hx), x1: middle + (level.floes ? half : hx), z0: -hz, z1: hz, top: 0,
  }));
  const [sw, sd] = plan.seat ?? [1, 0.6];
  const seats = Object.values(plan.seats).map(([x, z]) => ({ name: 'seat', x0: x - sw, x1: x + sw, z0: z - sd, z1: z + sd, top: 0 }));
  const blocks = [...floe.floor].flatMap((ground, spot) => {
    if (ground !== '#') return [];
    const [x, z] = spotAt(level, spot);
    return [{ spot, body: /** @type {import('./gap.js').Body} */ (bodyOf(BLOCK, stand({ x, y: 0, z }), -1)) }];
  });

  const holes = [...floe.floor].flatMap((ground, spot) => (ground === 'o' ? [spotAt(level, spot)] : []));

  /** Pip where he is for this side. Where he holds a floe it is both ways he is seen there, leaning on
   *  it and sitting up to the child. */
  const pipAt = (/** @type {string|null|undefined} */ side) => {
    const holds = Boolean(level.pip && side);
    const [x, z] = holds ? holdingSpot(plan, /** @type {string} */ (side))
      : plan.seats[side ?? 'middle'] ?? plan.seats.middle ?? plan.seats.left ?? [0, hz + 1];
    const turn = side === 'left' ? HOLD_TURN : -HOLD_TURN;
    const balls = holds ? [...PIP, ...placed(LEANING, stand({ x: 0, y: 0, z: 0, turn }))] : PIP;
    return /** @type {import('./gap.js').Body} */ (bodyOf(balls, stand({ x, y: 0, z }), -1));
  };

  const weighed = (/** @type {State} */ state) => restOf(floe, codesOf(level, state), state.pip);
  const full = weighed(start(level)).map(({ load }) => Math.max(1, load));

  /** How the floes lie while nothing moves: down on their heavier side, and higher in the water the fewer
   *  they carry. Not where Pip holds them. @param {State} state @returns {Lean[]} */
  const rests = (state) => weighed(state).map(({ tip, more, load }, i) => ({
    // `more` is in half columns
    ...restLean(tip, more / 2, plan.floes[i].half), y: level.pip ? 0 : RISE * (1 - load / full[i]),
  }));

  return {
    rests,
    /** How they lean while a finger shows what a swap would do. A floe that leans that way already goes
     *  further. @param {Lean[]} rest @param {Peek|null} found @returns {Lean[]} */
    shown(rest, found) {
      if (!found?.ok) return rest;
      return rest.map((lean, i) => {
        const tip = found.tips[i];
        // nobody dives from this floe, or it stays level
        if (!tip) return found.held[i] ? { x: 0, z: 0, y: lean.y } : lean;
        const goal = leanOf(tip, LEAN_HELD, plan.floes[i].half);
        return goal.x * lean.x + goal.z * lean.z > 0 ? { x: goal.x * FURTHER, z: goal.z * FURTHER, y: lean.y } : { ...goal, y: lean.y };
      });
    },
    level,
    plan,
    floe,
    crew,
    lane: createLane(plan),
    ice,
    seats,
    blocks,
    holes,
    pipAt,
    /** The middle of a spot with its floe flat. */
    ground: (/** @type {number} */ spot) => spotAt(level, spot),
    /** Which floe a spot is on. */
    floeOf: (/** @type {number} */ spot) => (level.floes && spot % floe.width >= floe.width / 2 ? 1 : 0),
    balls: (/** @type {number} */ id, frozen = false) => ballsOf(crew[id], frozen),
    /** Somebody who stands still on a spot. */
    standing(/** @type {number} */ spot) {
      const [x, z] = spotAt(level, spot);
      return stand({ x, y: 0, z });
    },
    /** @param {State} state @returns {Map<number, number>} the number of a figure to its spot */
    spotsOf(state) {
      /** @type {Map<number, number>} */
      const found = new Map();
      state.spots.forEach((id, spot) => { if (id !== null) found.set(id, spot); });
      return found;
    },
  };
}

/** @typedef {ReturnType<typeof stageOf>} Stage */
