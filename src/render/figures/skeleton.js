/**
 * @file The joints of a penguin and where each of them is for one shape, in plain
 * numbers. The whole figure is placed by the pose as one stiff thing
 * (contracts.js, `Pose`); here only its limbs move.
 */

import { ANKLE, BEAK, EYE, HEAD, NECK, ROCK, SHOULDER, TAIL } from './sizes.js';

/** @typedef {import('./motion.js').Shape} Shape */

/** Each joint sits on the one named in `PARENT`, which comes before it. */
export const JOINTS = Object.freeze(['root', 'sway', 'head', 'face', 'eyes', 'beak', 'flipL', 'flipR', 'tail', 'footL', 'footR']);
export const PARENT = Object.freeze([-1, 0, 1, 2, 3, 3, 1, 1, 1, 0, 0]);
export const JOINT = Object.freeze(Object.fromEntries(JOINTS.map((name, i) => [name, i])));

/** Where each joint stands in a penguin at rest, in its own coordinates. */
export const REST = Object.freeze([
  [0, 0, 0], [0, 0, 0], [0, NECK, 0], [0, HEAD, 0], [0, EYE, 0], [0, BEAK.y, BEAK.z],
  [-SHOULDER.x, SHOULDER.y, SHOULDER.z], [SHOULDER.x, SHOULDER.y, SHOULDER.z],
  [0, TAIL.y, TAIL.z], [-ANKLE.x, ANKLE.y, ANKLE.z], [ANKLE.x, ANKLE.y, ANKLE.z],
]);

/** @typedef {{ at: number[], turn: number[], size: number[] }} Joint `turn` is a quaternion x, y, z, w */

/** @returns {Joint[]} */
export const createJoints = () => JOINTS.map(() => ({ at: [0, 0, 0], turn: [0, 0, 0, 1], size: [1, 1, 1] }));

/** `out` after a turn about one of its own axes (0 x, 1 y, 2 z). */
function about(out, axis, angle) {
  if (angle === 0) return out;
  const s = Math.sin(angle / 2);
  const w = Math.cos(angle / 2);
  const [ax, ay, az, aw] = out;
  const x = axis === 0 ? s : 0;
  const y = axis === 1 ? s : 0;
  const z = axis === 2 ? s : 0;
  out[0] = ax * w + aw * x + ay * z - az * y;
  out[1] = ay * w + aw * y + az * x - ax * z;
  out[2] = az * w + aw * z + ax * y - ay * x;
  out[3] = aw * w - ax * x - ay * y - az * z;
  return out;
}

/** A joint at its place of rest, unturned. @param {Joint} joint @param {number} i */
function rest(joint, i) {
  const at = REST[i];
  const under = REST[PARENT[i]];
  for (let k = 0; k < 3; k += 1) {
    joint.at[k] = at[k] - under[k];
    joint.size[k] = 1;
    joint.turn[k] = 0;
  }
  joint.turn[3] = 1;
}

/**
 * Every joint from the shape. The root stays where it is: the pose places that.
 * @param {Joint[]} joints @param {Shape} s
 */
export function bend(joints, s) {
  for (let i = 1; i < joints.length; i += 1) rest(joints[i], i);

  // The body rocks and stretches about its middle, so that neither end goes far.
  const sway = joints[JOINT.sway];
  about(sway.turn, 2, s.sway);
  const wide = 1 - s.stretch * 0.4;
  sway.size[0] = wide;
  sway.size[1] = 1 + s.stretch;
  sway.size[2] = wide;
  sway.at[0] = ROCK * Math.sin(s.sway);
  sway.at[1] = ROCK * (1 - Math.cos(s.sway)) + s.bob - ROCK * s.stretch * 0.5;

  // Tipped first, then turned about its own axis: so the hat stays where it is when it looks round.
  about(about(joints[JOINT.head].turn, 0, s.headPitch), 1, s.headYaw);
  about(joints[JOINT.face].turn, 0, s.facePitch);
  joints[JOINT.eyes].size[1] = s.eyes;
  about(joints[JOINT.beak].turn, 0, s.beak * 0.4);

  for (const side of [-1, 1]) {
    const left = side < 0;
    const flip = joints[left ? JOINT.flipL : JOINT.flipR].turn;
    // The stroke first, so that it goes to the front and back also when the flipper stands out.
    about(about(flip, 0, left ? s.sweepL : s.sweepR), 2, (left ? s.spreadL : s.spreadR) * side);

    const up = left ? s.footL : s.footR;
    const foot = joints[left ? JOINT.footL : JOINT.footR];
    foot.at[1] += up + s.footBack * 0.02;
    foot.at[2] -= s.footBack * 0.03;
    about(foot.turn, 0, s.footBack * 0.75 - up * 4);
  }
  about(about(joints[JOINT.tail].turn, 1, s.tail), 0, -0.45);
  return joints;
}
