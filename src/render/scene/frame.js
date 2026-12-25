/**
 * @file One frame: the picture of the state, or of the moment of what moves, with what a finger holds
 * laid over it, the eyes of everybody on what happens, and the signs round them.
 */

import { onFloe } from '../swim/pose.js';
import { FLAT, onLean, paint } from './picture.js';
import { clamp01 } from './motion.js';
import { wash } from './wash.js';

/** @typedef {import('./picture.js').Picture} Picture */
/** @typedef {import('../../contracts.js').Pose} Pose */

/** Seconds in which the lean that a finger showed goes over into that of the turn. */
const CARRY_S = 0.3;
/** A swimmer's middle is this far ahead of its feet when it lies flat (`render/swim/pool.js`). */
const MIDDLE = 0.6;
/** Under this much nobody sees the shadow of a swimmer: they are on top of the water. */
const SHADE_FROM = 0.15;
const DEEP = 1.4;

/**
 * What moves: the first moments while its plan is worked out, then the plan (`turning.js`).
 * @typedef {{ done: boolean, update: (dt: number, clock: number) => unknown,
 *             sample: (clock: number) => { poses: Map<number, Pose|null>, leans: import('../../contracts.js').Lean[], ice: number[] },
 *             finish: () => void }} Moving
 */

/**
 * What the board is doing now, in one object that the board and this file share.
 * `carry`: the lean a finger showed when the turn took over. `gaze`: seconds everybody still looks
 * at Pip.
 * @typedef {{ level: import('../../contracts.js').Level | null,
 *             stage: import('../swim/stage.js').Stage | null,
 *             swim: ReturnType<typeof import('../swim/pool.js').createSwim> | null,
 *             state: import('../../contracts.js').State | null,
 *             turning: Moving | null,
 *             carry: { t: number, leans: import('../../contracts.js').Lean[] } | null,
 *             picture: Picture | null, clock: number, calm: boolean, gaze: number }} Now
 */

/** @param {Now} now @param {any} parts */
export function createFrame(now, { hold, fingers, help, teach, targets, cast, things, host, water, tumbles, front }) {
  /** Who is under water, for the shadows on the sea, filled anew each time. */
  const under = [];

  /** The picture of the moment of what moves, with the lean a finger showed fading out of it. */
  function moving() {
    const { stage, turning, carry, clock } = now;
    const sample = turning.sample(clock);
    const poses = new Map(sample.poses);
    const leans = sample.leans.map((lean) => ({ x: lean.x, z: lean.z, y: lean.y ?? 0 }));
    const fade = carry ? 1 - clamp01((clock - carry.t) / CARRY_S) : 0;
    if (fade > 0) {
      const more = carry.leans.map((lean) => ({ x: lean.x * fade, z: lean.z * fade }));
      leans.forEach((lean, floe) => { lean.x += more[floe].x; lean.z += more[floe].z; });
      const two = stage.plan.floes.length > 1;
      for (const [id, pose] of poses) {
        // swimmers say how deep they are; everybody else stands on a floe or has just left it
        if (!pose || pose.under !== undefined || pose.how === 'dive') continue;
        const floe = two && pose.x > 0 ? 1 : 0;
        poses.set(id, onFloe(pose, more[floe] ?? FLAT, stage.plan.floes[floe].middle));
      }
    }
    return { poses, leans, ice: sample.ice };
  }

  /** Where a spot is now, on its floe. */
  const at = (/** @type {number} */ spot) => {
    const { stage, picture } = now;
    const floe = stage.floeOf(spot);
    const { x, y, z } = onLean(stage, stage.standing(spot), floe, picture.leans);
    return { x, y, z, lean: picture.leans[floe] };
  };

  /** The point of the ice that everybody looks at, or null. @returns {[number, number]|null} */
  function watched() {
    const { stage, turning, picture, gaze } = now;
    if (gaze > 0) return targets.spot({ pip: null });
    const held = hold.at(stage) ?? (fingers.picked === null ? null : stage.ground(fingers.picked));
    if (held || !turning) return held;
    for (const pose of picture.poses.values()) if (pose && (pose.how === 'dive' || pose.how === 'belly')) return [pose.x, pose.z];
    return null;
  }

  function attend() {
    const { picture } = now;
    const eyes = watched();
    host.look(eyes && [eyes[0], 0.5, eyes[1]]);
    if (!eyes) return;
    for (const [id, pose] of picture.poses) {
      if (!pose || pose.how !== 'stand' || Math.hypot(pose.x - eyes[0], pose.z - eyes[1]) < 0.3) continue;
      picture.poses.set(id, { ...pose, look: eyes });
    }
  }

  function signs() {
    const { stage, state, calm, turning } = now;
    const helped = turning ? { rings: [], arrow: null } : help.signs(stage, at);
    const rings = [...helped.rings];
    for (const spot of hold.out) rings.push({ ...at(spot), kind: 'jump' });
    if (hold.lands !== null && !hold.out.includes(hold.lands)) rings.push({ ...at(hold.lands), kind: 'pick' });
    for (const spot of [fingers.picked, fingers.flash(calm)]) {
      if (spot !== null && state.spots[spot] !== null) rings.push({ ...at(spot), kind: 'pick' });
    }
    return { rings, arrow: helped.arrow, ...teach.signs(targets.spot) };
  }

  function shadows() {
    under.length = 0;
    for (const pose of now.picture.poses.values()) {
      if (!pose || !(pose.under > SHADE_FROM)) continue;
      const ahead = MIDDLE * Math.sin(pose.tilt?.[0] ?? 0);
      under.push({ x: pose.x + Math.sin(pose.turn) * ahead, z: pose.z + Math.cos(pose.turn) * ahead, turn: pose.turn, k: Math.min(1, pose.under / DEEP) });
    }
    water.under(under);
  }

  /** The floes lie on the water as the picture says, with the water that runs over a low edge. */
  function float() {
    const { stage, picture, clock, calm } = now;
    front()?.floes.forEach((floe, i) => {
      const lean = picture.leans[i] ?? FLAT;
      floe.position.y = lean.y ?? 0;
      floe.rotation.set(lean.x, 0, lean.z);
      wash(floe, { plan: stage.plan, floe: i, lean, clock, calm });
    });
  }

  return function compose() {
    const { level, stage, swim, state, turning, calm, clock } = now;
    if (!level || !stage || !state) return;
    if (turning) now.picture = moving();
    else {
      now.picture = paint(stage, state, swim, clock, hold.leans);
      hold.apply(stage, now.picture);
      fingers.apply(stage, state, now.picture, calm);
    }
    attend();
    tumbles.show(now.picture, clock);
    things.dress(now.picture, state, level);
    cast.write(now.picture);
    float();
    cast.marks?.set(signs());
    shadows();
  };
}
