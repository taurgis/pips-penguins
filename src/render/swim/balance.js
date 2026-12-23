/**
 * @file Keeping one's balance while a floe leans: flippers flapping and a lean into the slope, not
 * everybody at the same moment, and now and then somebody who falls flat, gets up and sees stars.
 * A fall is only chosen where it touches nobody. In calm motion there is none of this.
 */

import { posture } from './body.js';
import { between, bodyOf, toBox, unlean } from './gap.js';
import { clamp, dip, ease, onFloe, stand, turnTo } from './pose.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {{ x: number, z: number }} Lean */

/** Seconds the floe leans before anybody slides: time to fight for balance. */
export const HOLD_S = 0.16;
/**
 * How far into the slope they lean: 1 is bolt upright while the floe is not. Sideways less, and all
 * at once: two that stand side by side have hardly any room between them.
 */
const AGAINST = 1.15;
const SIDEWAYS = 0.6;
/** How far they rock to and fro while they fight for it: rows leave room for that, neighbours not. */
const ROCK = 0.13;
/** Those who stay lean into the slope this long, so that they are upright when a slider arrives. */
const STAY_S = 0.3;

/** A fall: flat by `DOWN`, getting up from `UP`, on the feet and turned back at `FALL_S`. */
const TEETER = 0.18;
const DOWN = 0.4;
const UP = 0.66;
export const FALL_S = 1;
/** How flat somebody lies who fell. */
const FLAT = 1.35;
const STEP = 1 / 60;
/** So many are tried at most, so that the plan of a turn is not kept waiting. */
const TRIES = 3;
/** Nobody nearer than this while somebody falls, and no further into the ice or over its edge. */
const AIR = 0.02;
const SNOW = 0.1;
const OVER = 0.35;

/** A number from 0 to 1 that is always the same for the same two. */
const chance = (/** @type {number} */ a, /** @type {number} */ b) => {
  const v = Math.sin(a * 91.7 + b * 47.3 + 11.1) * 24634.6345;
  return v - Math.floor(v);
};

/** To and fro, each at its own beat. */
const rocking = (/** @type {number} */ t, /** @type {number} */ id) => Math.sin(t * (12 + chance(id, 3) * 4) + chance(id, 4) * 6.3) * ROCK;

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
    const coming = ease((t - late) / 0.12);
    const going = 1 - ease((t - start) / 0.14);
    const flap = coming * (1 - ease((t - start - 0.04) / 0.16));
    return fighting(pose(t), lean(t), coming * going, ease(t / 0.14) * going, flap, rocking(t, id));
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
    const coming = ease((t - late) / 0.12);
    const going = 1 - ease((t - STAY_S) / 0.2);
    const flap = coming * hard * (1 - ease((t - end + 0.2) / 0.2));
    return fighting(standing, lean(t), coming * going, ease(t / 0.14) * going, flap, rocking(t, id));
  };
}

/**
 * One who fell: flaps, flops the way `way` looks, lies a moment and gets up again.
 * @param {Stage} stage @param {number} id @param {Pose} standing @param {number} way the turn it falls to
 * @returns {(t: number) => Pose} `t` from the start of the lean
 */
function falling(stage, id, standing, way) {
  const balls = stage.balls(id);
  return (t) => {
    const pitch = FLAT * ease((t - TEETER) / (DOWN - TEETER)) * (1 - ease((t - UP) / (FALL_S - 0.08 - UP)));
    const flat = pitch > 0.2;
    const turned = ease((t - TEETER + 0.04) / 0.14) * (1 - ease((t - FALL_S + 0.16) / 0.16));
    return stand({
      ...standing,
      y: flat ? Math.max(0, dip(posture(balls, 'belly', pitch), pitch) - 0.04) : 0,
      turn: turnTo(0, way, turned),
      tilt: [pitch, 0],
      how: flat ? 'belly' : 'stand',
      k: flat ? clamp((t - TEETER) / (FALL_S - TEETER)) : 0,
      wobble: ease(t / 0.1) * (1 - ease((t - TEETER) / 0.12)),
    });
  };
}

/**
 * Whether a fall touches nobody, and stays on the ice.
 * @yields {void} between a few moments, so that no frame waits
 * @returns {Generator<void, boolean, void>}
 */
function* clear({ stage, others, floe, pose, id, lean, go }) {
  const box = stage.ice[floe];
  const { middle } = stage.plan.floes[floe];
  const balls = stage.balls(id);
  for (let t = TEETER - 0.08, n = 0; t <= FALL_S; t += STEP, n += 1) {
    if (n % 6 === 5) yield;
    const now = lean(t);
    const body = bodyOf(balls, onFloe(pose(t), now, middle));
    if (!body) return false;
    const flat = unlean(body, now, middle);
    if (toBox(flat, box) < -SNOW) return false;
    if (flat.balls.some(([x, , z, r]) => x - r < box.x0 - OVER || x + r > box.x1 + OVER || z - r < box.z0 - OVER || z + r > box.z1 + OVER)) return false;
    if (others(go + t).some((other) => between(body, other) < AIR)) return false;
  }
  return true;
}

/**
 * Who falls, if anybody: the first of those who stay, in an order that follows from `seed`, with a
 * way to fall that touches nobody. Call it when everybody else of this lean has its moves.
 * @param {Object} what
 * @param {Stage} what.stage
 * @param {{ id: number, floe: number, spot: number }[]} what.stayers
 * @param {(t: number, skip: number) => import('./gap.js').Body[]} what.others everybody else at `t`, in the plan's time
 * @param {(floe: number, t: number) => Lean} what.lean from the start of the lean
 * @param {(floe: number) => import('../../contracts.js').Tip} what.tip
 * @param {number} what.go when the floe starts to lean @param {number} what.seed
 * @yields {void} between a few moments, so that no frame waits
 * @returns {Generator<void, { id: number, floe: number, spot: number, pose: (t: number) => Pose, thud: number } | null, void>}
 */
export function* planFall({ stage, stayers, others, lean, tip, go, seed }) {
  const order = [...stayers].sort((a, b) => chance(a.id, seed) - chance(b.id, seed)).slice(0, TRIES);
  for (const { id, floe, spot } of order) {
    // down the slope first; else towards the child, or to a side
    const down = { left: -Math.PI / 2, right: Math.PI / 2, back: Math.PI, front: 0 }[/** @type {'left'} */ (tip(floe))];
    for (const way of new Set([down, 0, -Math.PI / 2, Math.PI / 2])) {
      const pose = falling(stage, id, stage.standing(spot), way);
      const fits = yield* clear({ stage, others: (t) => others(t, id), floe, pose, id, lean: (t) => lean(floe, t), go });
      if (fits) return { id, floe, spot, pose, thud: DOWN };
    }
  }
  return null;
}
