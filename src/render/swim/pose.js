/**
 * @file Numbers for moving figures without Three.js: easing, the pose of the contract as points in the
 * world, and how a pose on a leaning floe looks from outside.
 */

/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {import('../../contracts.js').Balls} Balls */

export const clamp = (/** @type {number} */ k) => Math.min(1, Math.max(0, k));
export const ease = (/** @type {number} */ k) => { const q = clamp(k); return q * q * (3 - 2 * q); };
export const mix = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ k) => a + (b - a) * k;

/** A plan made in steps, all at once. @template T @param {Generator<void, T, void>} steps @returns {T} */
export function drain(steps) {
  let step = steps.next();
  while (!step.done) step = steps.next();
  return step.value;
}

/** From one angle to another the short way round. */
export function turnTo(/** @type {number} */ from, /** @type {number} */ to, /** @type {number} */ k) {
  const d = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + d * k;
}

/** @param {Partial<Pose> & { x: number, y: number, z: number }} pose @returns {Pose} */
export const stand = (pose) => ({ turn: 0, how: 'stand', k: 0, tilt: [0, 0], ...pose });

/** The nine numbers of Three's `rotation.order = 'YXZ'`, row by row. */
function matrix(/** @type {Pose} */ { turn, tilt = [0, 0] }) {
  const [pitch, roll] = tilt;
  const [a, b, c, d, e, f] = [Math.cos(pitch), Math.sin(pitch), Math.cos(turn), Math.sin(turn), Math.cos(roll), Math.sin(roll)];
  return [
    c * e + d * b * f, d * b * e - c * f, a * d,
    a * f, a * e, -b,
    c * b * f - d * e, d * f + c * b * e, a * c,
  ];
}

/** The balls of a figure where a pose puts them: `[x, y, z, radius]` in the world. */
export function placed(/** @type {Balls} */ balls, /** @type {Pose} */ pose) {
  const m = matrix(pose);
  return balls.map(([x, y, z, r]) => /** @type {[number, number, number, number]} */ ([
    pose.x + m[0] * x + m[1] * y + m[2] * z,
    pose.y + m[3] * x + m[4] * y + m[5] * z,
    pose.z + m[6] * x + m[7] * y + m[8] * z,
    r,
  ]));
}

/** How far a body tilted forward by `pitch` reaches ahead of its feet with `sign` 1; with -1 where its
 *  back end is, behind the feet and so negative. */
export function reach(/** @type {Balls} */ balls, /** @type {number} */ pitch, sign = 1) {
  const [c, s] = [Math.cos(pitch), Math.sin(pitch)];
  let far = -Infinity;
  for (const [, y, z, r] of balls) far = Math.max(far, sign * (y * s + z * c) + r);
  return sign * far;
}

/** How far a body tilted forward goes below its feet, so that it can be lifted out of the ice. */
export function dip(/** @type {Balls} */ balls, /** @type {number} */ pitch) {
  const [c, s] = [Math.cos(pitch), Math.sin(pitch)];
  let low = 0;
  for (const [, y, z, r] of balls) low = Math.max(low, r - (y * c - z * s));
  return low;
}

/**
 * A pose on a floe that leans, seen from the world. The floe turns about its middle, at
 * `[middle, 0, 0]`, by `rotation.x` and `rotation.z` in Three's order XYZ.
 * @param {Pose} pose @param {import('../../contracts.js').Lean} lean @param {number} middle @returns {Pose}
 */
export function onFloe(pose, lean, middle) {
  if (!lean.x && !lean.z) return lean.y ? { ...pose, y: pose.y + lean.y } : pose;
  const [cx, sx, cz, sz] = [Math.cos(lean.x), Math.sin(lean.x), Math.cos(lean.z), Math.sin(lean.z)];
  const l = [cz, -sz, 0, cx * sz, cx * cz, -sx, sx * sz, sx * cz, cx];
  const [dx, dy, dz] = [pose.x - middle, pose.y, pose.z];
  const m = matrix(pose);
  const both = (/** @type {number} */ row, /** @type {number} */ col) =>
    l[row * 3] * m[col] + l[row * 3 + 1] * m[3 + col] + l[row * 3 + 2] * m[6 + col];
  const r12 = both(1, 2);
  return {
    ...pose,
    x: middle + l[0] * dx + l[1] * dy + l[2] * dz,
    y: (lean.y ?? 0) + l[3] * dx + l[4] * dy + l[5] * dz,
    z: l[6] * dx + l[7] * dy + l[8] * dz,
    turn: Math.atan2(both(0, 2), both(2, 2)),
    tilt: [Math.asin(Math.max(-1, Math.min(1, -r12))), Math.atan2(both(1, 0), both(1, 1))],
  };
}

/** `k` of the way from one lean of a floe to another. */
export const mixLean = (/** @type {import('../../contracts.js').Lean} */ one, /** @type {import('../../contracts.js').Lean} */ two,
  /** @type {number} */ k) =>
  ({ x: mix(one.x, two.x, k), z: mix(one.z, two.z, k), y: mix(one.y ?? 0, two.y ?? 0, k) });

/** A floe that finds its new balance in the water: 0 to 1, past it by PAST and once a little back. */
export const SWING_S = 1.5;
export const PAST = 0.14;
export function swing(t, past = PAST) {
  if (t <= 0) return 0;
  if (t >= SWING_S) return 1;
  const s = 1 - Math.exp(-2.45 * t) * (Math.cos(3.9 * t) + (2.45 / 3.9) * Math.sin(3.9 * t)) * (1 - ease((t - 0.9) / 0.6));
  return 1 + (s - 1) * (s > 1 ? past / PAST : 1);
}
/** The press of those who push off: 0 to 1 and back. */
export const press = (t) => (t > 0 && t < 0.3 ? Math.sin((Math.PI * t) / 0.3) ** 2 : 0);
