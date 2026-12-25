/**
 * @file Into the sea: a diver pushes off on their side of the floe, and comes down head first where
 * nobody else does just then. The planner tries landing points, heights and moments until the whole
 * way is clear of everybody: of who stands, of the divers before, and of the swimmers, who go under
 * for who lands beside them.
 */

import { WATER } from '../../shared/floe.js';
import { between, bodyOf, toBox, unlean } from './gap.js';
import { clamp, ease, mix, onFloe, stand, turnTo } from './pose.js';

/** @typedef {import('./stage.js').Stage} Stage */
/** @typedef {import('./gap.js').Body} Body */
/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').Tip} Tip */

/** The middle of a figure, above its feet: it turns about this in the air. */
const WAIST = 0.55;
const HEIGHTS = [1.1, 1.6, 2.2, 2.9, 3.6];
/** Not two splashes in the same place at nearly the same moment. */
const APART_S = 0.6;
const APART = 0.9;
/** The least air in a plan, looked at this often; the gap test asks for more than nothing. */
export const AIR = 0.045;
export const SAMPLE = 0.02;
/** A way through the air is looked at more often: a diver is fast. */
export const AIRBORNE = 0.01;
const ROUGH = 0.06;
/** A penguin that stands has the round of its belly this deep in the snow. */
export const SUNK = 0.12;
/** In the air the ice is kept at a little more distance than on the feet. */
export const SKIM = 0.09;

/**
 * The flight from (sx, sz) on the ice to a landing: `k` from 0, still standing, to 1, under water.
 * @returns {(k: number) => Pose}
 */
export function flight(/** @type {number} */ sx, sz, lx, lz, /** @type {number} */ high) {
  const way = Math.atan2(lx - sx, lz - sz);
  return (k) => {
    const e = clamp((k - 0.1) / 0.75);
    const middle = mix(WAIST, WATER - 0.8, k ** 2.2) + high * Math.sin(Math.PI * k ** 0.7);
    const pitch = -0.3 * Math.sin(Math.min(1, k * 2.5) * Math.PI) + 2.85 * ease((k - 0.3) / 0.65);
    const turn = turnTo(0, way, ease(k * 4));
    return stand({
      x: mix(sx, lx, e) - WAIST * Math.sin(pitch) * Math.sin(turn),
      y: middle - WAIST * Math.cos(pitch),
      z: mix(sz, lz, e) - WAIST * Math.sin(pitch) * Math.cos(turn),
      turn, tilt: [pitch, 0], how: k > 0 ? 'dive' : 'stand', k,
    });
  };
}

/** The side of the floe that somebody leaves from, when it leans `tip` and they stood at `spot`: their
 *  own, also when that one goes down, and from the middle the side that comes up. */
export function sideFor(/** @type {Stage} */ stage, /** @type {number} */ spot, /** @type {Tip} */ tip, /** @type {number} */ odd) {
  const floe = stage.floeOf(spot);
  /** @type {Tip} */
  let side = tip === 'left' ? 'right' : tip === 'right' ? 'left' : tip === 'front' ? 'back' : tip === 'back' ? 'front' : null;
  if (tip) {
    const [x, z] = stage.ground(spot);
    const { middle } = stage.plan.floes[floe];
    const there = { left: x < middle - 0.01, right: x > middle + 0.01, front: z > 0.01, back: z < -0.01 };
    if (there[tip]) side = tip;
  }
  if (side === null) {
    const [x] = stage.ground(spot);
    side = x < -0.01 || (x < 0.01 && odd % 2) ? 'left' : 'right';
  }
  // Nobody dives into the water between two floes: it is too narrow.
  if (stage.plan.floes.length > 1 && side === (floe ? 'left' : 'right')) side = 'back';
  return side;
}

/** When the middle of a flight meets the water, from 0 to 1, and where. */
function meets(/** @type {(k: number) => Pose} */ path) {
  for (let k = 0.3; k < 1; k += 0.01) {
    const pose = path(k);
    const [pitch] = pose.tilt ?? [0, 0];
    if (pose.y + WAIST * Math.cos(pitch) <= WATER) return k;
  }
  return 1;
}

/**
 * Whether a way through the air is clear.
 * @param {object} what
 * @param {(t: number) => Pose} what.pose @param {import('../../contracts.js').Balls} what.balls
 * @param {number} what.from @param {number} what.to
 * @param {(t: number, near: Pose) => Body[]} what.others everybody who could be in the way of `near`
 * @param {Stage} what.stage @param {string|null|undefined} what.pip
 * @param {(floe: number, t: number) => { x: number, z: number }} [what.leanAt] how the floes lie then
 */
export function clear({ pose, balls, from, to, others, stage, pip, leanAt }) {
  const beside = stage.pipAt(pip);
  /** Whether the way is clear at every `step`. */
  const open = (/** @type {number} */ step) => {
    for (let t = from; t <= to; t += step) {
      const at = pose(t);
      const body = bodyOf(balls, at);
      if (!body) continue;
      const deep = at.how === 'stand' ? SUNK : SKIM;
      for (const [floe, box] of stage.ice.entries()) {
        const flat = leanAt ? unlean(body, leanAt(floe, t), stage.plan.floes[floe].middle) : body;
        if (toBox(flat, box) < -deep) return false;
      }
      for (const box of stage.seats) if (toBox(body, box) < -deep) return false;
      if (between(body, beside, AIR) < AIR) return false;
      for (const other of others(t, at)) if (between(body, other, AIR) < AIR) return false;
    }
    return true;
  };
  // a rough look first: most ways that are not clear show it there
  return open(ROUGH) && open(AIRBORNE);
}

/**
 * Where and when one diver goes. `earliest`: not before this. `taken`: the splashes so far. It stops
 * after every way that was not clear, so that a slow tablet can spread the search over pictures.
 * @param {object} what
 * @param {Stage} what.stage @param {number} what.spot @param {Tip} what.side the side they leave from
 * @param {import('../../contracts.js').Balls} what.balls
 * @param {number} what.earliest
 * @param {{ x: number, z: number, t: number }[]} what.taken
 * @param {(t: number, landing: { x: number, z: number, t: number }, near: Pose) => Body[]} what.others
 * @param {string|null|undefined} what.pip
 * @param {(floe: number, t: number) => { x: number, z: number }} [what.leanAt] how the floes lie then
 * @param {import('../../contracts.js').Lean} [what.lean] how their floe lies as they take off
 */
export function* planDive({ stage, spot, side, balls, earliest, taken, others, pip, leanAt, lean }) {
  const [sx, sz] = stage.ground(spot);
  const { middle } = stage.plan.floes[stage.floeOf(spot)];
  /** They take off from the floe as it lies, and are free of it a moment later. */
  const freed = (/** @type {Pose} */ pose, /** @type {number} */ t,
    /** @type {import('../../contracts.js').Lean|undefined} */ lies) => {
    const k = 1 - ease(t / 0.3);
    return lies && k > 0 && (lies.x || lies.z || lies.y) ? onFloe(pose, { x: lies.x * k, z: lies.z * k, y: (lies.y ?? 0) * k }, middle) : pose;
  };
  const points = stage.lane.landings(side)
    .sort((a, b) => Math.hypot(a[0] - sx, a[1] - sz) - Math.hypot(b[0] - sx, b[1] - sz));
  if (!points.length) points.push([0, stage.plan.half[1] + 1]);
  let fallback = null;
  for (let wait = 0; wait < 24; wait += 1) {
    const start = earliest + wait * 0.08;
    for (const high of HEIGHTS) {
      for (const [lx, lz] of points.slice(0, 9)) {
        const path = flight(sx, sz, lx, lz, high);
        const far = Math.hypot(lx - sx, lz - sz);
        const long = 0.48 + 0.04 * far + 0.035 * high;
        const k = meets(path);
        const at = path(k);
        const landing = { x: lx, z: lz, t: start + long * k };
        const lies = leanAt ? leanAt(stage.floeOf(spot), start) : lean;
        const pose = (/** @type {number} */ t) => freed(path(clamp((t - start) / long)), t - start, lies);
        const found = { start, end: start + long, landing, pose, from: /** @type {[number, number]} */ ([at.x, at.z]), tight: false };
        fallback ??= { ...found, tight: true };
        if (taken.some((old) => Math.abs(old.t - landing.t) < APART_S && Math.hypot(old.x - lx, old.z - lz) < APART)) continue;
        if (clear({ pose, balls, from: start, to: start + long * 0.999, others: (t, near) => others(t, landing, near), stage, pip, leanAt })) return found;
        yield;
      }
    }
  }
  return /** @type {NonNullable<typeof fallback>} */ (fallback);
}
