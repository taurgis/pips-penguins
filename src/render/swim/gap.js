/**
 * @file The smallest gap between two that can be seen: figures as balls in the world, boxes for the
 * ice. The planners of the movements and the gap test measure with the same numbers.
 */

import { posture } from './body.js';
import { placed } from './pose.js';

/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').Balls} Balls */
/** `ball`: everything posed lies within `reach` of `mid`, so far figures are skipped at once. */
/** @typedef {{ balls: [number, number, number, number][], mid: [number, number, number], reach: number }} Body */
/** An upright box of ice. `top` is its upper side. */
/** @typedef {{ name: string, x0: number, x1: number, z0: number, z1: number, top: number }} Box */

/** Nothing below this is seen. */
const UNDER = -0.35;

/**
 * A figure where its pose puts it, with only the balls that show above the water.
 * @param {Balls} balls @param {Pose} pose @param {number} [water] @returns {Body|null} null: all under water
 */
export function bodyOf(balls, pose, water = UNDER) {
  const shown = placed(posture(balls, pose.how, pose.tilt?.[0] ?? 0), pose).filter((ball) => ball[1] + ball[3] > water);
  if (!shown.length) return null;
  /** @type {[number, number, number]} */
  const mid = [0, 0, 0];
  for (const ball of shown) for (let i = 0; i < 3; i += 1) mid[i] += ball[i] / shown.length;
  let reach = 0;
  for (const ball of shown) reach = Math.max(reach, Math.sqrt(square(ball, mid)) + ball[3]);
  return { balls: shown, mid, reach };
}

/**
 * The smallest gap between two bodies, or `enough` when they are further apart than that.
 * @param {Body} a @param {Body} b @param {number} [enough]
 */
export function between(a, b, enough = 1) {
  const far = enough + a.reach + b.reach;
  if (square(a.mid, b.mid) >= far * far) return enough;
  let least = enough;
  // the busiest loop of the gap test: a root only when the pair can be the closest so far
  for (const p of a.balls) {
    const near = least + p[3] + b.reach;
    if (near <= 0 || square(p, b.mid) >= near * near) continue;
    for (const q of b.balls) {
      const room = least + p[3] + q[3];
      if (room <= 0) continue;
      const apart = square(p, q);
      if (apart < room * room) least = Math.sqrt(apart) - p[3] - q[3];
    }
  }
  return least;
}

/** @param {number[]} p @param {number[]} q the square of the distance between two points */
function square(p, q) {
  const x = p[0] - q[0];
  const y = p[1] - q[1];
  const z = p[2] - q[2];
  return x * x + y * y + z * z;
}

/** The smallest gap between a body and a box of ice. @param {Body} body @param {Box} box */
export function toBox(body, box, enough = 1) {
  let least = enough;
  for (const [x, y, z, r] of body.balls) {
    const dx = Math.max(box.x0 - x, 0, x - box.x1);
    const dy = Math.max(y - box.top, 0);
    const dz = Math.max(box.z0 - z, 0, z - box.z1);
    const out = Math.hypot(dx, dy, dz);
    // Inside the box the depth counts, towards the top.
    const gap = (out > 0 ? out : y - box.top) - r;
    if (gap < least) least = gap;
  }
  return least;
}

/**
 * A body seen from a floe that leans, so that the ice can be taken as flat. The floe turns about its
 * middle, at `[middle, 0, 0]`, in Three's order XYZ.
 * @param {Body} raw @param {import('../../contracts.js').Lean} lean @param {number} middle @returns {Body}
 */
export function unlean(raw, lean, middle) {
  const down = lean.y ?? 0;
  const lower = (/** @type {[number, number, number, number]} */ [x, y, z, r]) =>
    /** @type {[number, number, number, number]} */ ([x, y - down, z, r]);
  const body = down ? { balls: raw.balls.map(lower), mid: /** @type {Body['mid']} */ ([raw.mid[0], raw.mid[1] - down, raw.mid[2]]), reach: raw.reach } : raw;
  if (!lean.x && !lean.z) return body;
  const [cx, sx, cz, sz] = [Math.cos(lean.x), Math.sin(lean.x), Math.cos(lean.z), Math.sin(lean.z)];
  // the inverse of the turn: its rows are the columns
  const back = ([x, y, z, r]) => /** @type {[number, number, number, number]} */ ([
    middle + cz * (x - middle) + cx * sz * y + sx * sz * z,
    -sz * (x - middle) + cx * cz * y + sx * cz * z,
    -sx * y + cx * z,
    r,
  ]);
  const [x, y, z] = back([...body.mid, 0]);
  return { balls: body.balls.map(back), mid: [x, y, z], reach: body.reach };
}
