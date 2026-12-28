/**
 * @file Pip in front of the floe or beside it, only through `PipFigure`. He sits on his small floe,
 * leaps to the other one, looks at what happens and takes the moods of what is said. Where the board
 * says that he holds a floe he leans on its edge, and turns round to the child to cheer.
 *
 * The board says it with an object beside him whose `userData.holds` is a `Holding`.
 */

import { createPip, pipSteps } from '../pip/Pip.js';
import { turnTo } from '../swim/pose.js';
import { HOLD_TURN } from '../swim/stage.js';
import { smooth } from './motion.js';

/** He is drawn to the size that the swimmers keep clear of (`render/swim/body.js`, `PIP`). */
export const SIZE = 0.98;
/** A leap to the other floe: seconds, height, and how far it swings out over the water. */
const WALK = { long: 1.1, high: 0.72, out: 0.55 };
/** Of those seconds: gathered until here, in the air until there, then down on his paws. */
const [OFF, DOWN] = [0.34, 0.8];
/** The little hop with which he turns round. */
const ROUND = { long: 0.34, high: 0.16, out: 0 };
/** Nose up on the way up, and down on the way down. */
const NOSE = 0.3;
/** The board is seen from above, so he holds his chin up. */
export const CHIN = 0.3;
/** Seconds after which a mood that would go on for ever is over. */
const ENDS = { cheer: 3.3, talk: 2.6, heave: 1 };
/** Where the child's eyes are, seen from him: above and in front. */
const CHILD = { up: 2.2, front: 5 };
const LEANS = new Set(['lean', 'heave']);
/** How far one way of facing is from another, the short way round. */
const apart = (/** @type {number} */ a, /** @type {number} */ b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('../../contracts.js').PipMood} PipMood */
/** `lift`: how far the edge under his paws is above where it is when the floe lies flat. `shoves`:
 *  counts the times that the floe wanted to come up. @typedef {{ lift: number, shoves: number }} Holding */

/** @param {any} parent */
export function createHost(parent) {
  /** @type {ReturnType<typeof createPip>|null} */
  let pip = null;
  /** @type {QualityPreset} */
  let quality = 'balanced';
  let calm = false;
  let left = 0;
  /** Where he sits, and the way he is turned. @type {[number, number]} */
  let seat = [0, 0];
  let heading = 0;
  /** Just put there: he is turned the right way at once. */
  let fresh = true;
  let shoves = 0;
  /** What the board wants him to look at, and what was last asked of him. */
  let wanted = /** @type {[number, number, number]|null} */ (null);
  let looking = '';
  /** A leap from one place or way of sitting to another.
   *  @type {{ from: [number, number], turn: number, t: number, how: typeof WALK, done: () => void }|null} */
  let hop = null;

  /** @returns {Holding|null} */
  const holding = () => parent.children.find((child) => child.userData.holds)?.userData.holds ?? null;
  /** The way he faces when he leans on the floe on his side. */
  const toFloe = () => (seat[0] < 0 ? HOLD_TURN : -HOLD_TURN);
  const wayToFace = () => (holding() && LEANS.has(pip?.pose ?? '') ? toFloe() : 0);

  function place(x, y, z, way, nose = 0) {
    pip?.group.position.set(x, y, z);
    pip?.group.rotation.set(nose, way, 0, 'YXZ');
  }

  function make() {
    if (pip) return;
    pip = createPip({ preset: quality, chin: CHIN });
    pip.group.scale.setScalar(SIZE);
    place(seat[0], 0, seat[1], 0);
    pip.setCalm(calm);
    pip.update(0);
    looking = '';
    fresh = true;
    parent.add(pip.group);
  }

  function drop() {
    pip?.group.removeFromParent();
    pip?.dispose();
    pip = null;
  }

  function land() {
    const ended = hop;
    hop = null;
    pip?.act(null);
    ended?.done();
  }

  function leap(from, how, done = () => {}) {
    hop = { from, turn: heading, t: 0, how, done };
    if (how === WALK) pip?.act('gather', 0);
    else pip?.hop(0.05);
  }

  /** Where he is in his leap, `k` from 0 to 1. */
  function fly(k) {
    const { from, turn, how } = hop;
    const [dx, dz] = [seat[0] - from[0], seat[1] - from[1]];
    // after a leap to the other floe he takes hold of it; a hop on the spot turns him to what
    // he does now: to the floe, or to the child when he cheers
    const end = how === WALK ? (holding() ? toFloe() : 0) : wayToFace();
    // How far over the water he is: a leap to the other floe starts after he has gathered
    // and ends before he has his balance.
    const f = how === WALK ? Math.min(1, Math.max(0, (k - OFF) / (DOWN - OFF))) : k;
    const e = smooth(f);
    const arc = Math.sin(Math.PI * f);
    let way = turnTo(turn, end, e);
    let nose = 0;
    if (how === WALK) {
      // he turns to where he leaps as he gathers, and back when he has landed
      const ahead = Math.atan2(dx, dz + 0.001);
      way = k < DOWN ? turnTo(turn, ahead, smooth(k / OFF)) : turnTo(ahead, end, smooth((k - DOWN) / (1 - DOWN)));
      nose = -NOSE * Math.sin(2 * Math.PI * f);
      if (k < OFF) pip?.act('gather', k / OFF);
      else if (k < DOWN) pip?.act('leap', f);
      else pip?.act('stand');
    }
    heading = way;
    place(from[0] + dx * e, arc * how.high, from[1] + dz * e + arc * how.out, way, nose);
  }

  /** @param {[number, number, number]|null} at */
  function look(at) {
    const key = `${at ? at.map((v) => v.toFixed(1)).join() : ''} ${heading.toFixed(1)}`;
    if (key === looking || !pip) return;
    looking = key;
    pip.look(at);
  }

  return {
    /** Pip in steps, so that no picture waits for the whole of him. @param {QualityPreset} preset */
    steps(preset) {
      if (pip && quality === preset) return [];
      return [...pipSteps(preset), () => this.ready(preset)];
    },
    /** He is there, at this quality. @param {QualityPreset} preset */
    ready(preset) {
      if (preset !== quality) drop();
      quality = preset;
      make();
    },
    get busy() { return Boolean(hop) || Boolean(pip?.busy); },
    get object() { return pip?.group ?? null; },
    /** Sit here, at once. @param {[number, number]} at */
    sit(at) {
      seat = at;
      land();
      fresh = true;
    },
    /** Leap over the water to another floe. @param {[number, number]} at @returns {Promise<void>} */
    walk(at) {
      land();
      const from = seat;
      seat = at;
      if (calm || (from[0] === at[0] && from[1] === at[1])) {
        fresh = true;
        return Promise.resolve();
      }
      return new Promise((done) => { leap(from, WALK, done); });
    },
    /** @param {PipMood|null} mood */
    mood(mood) {
      left = mood ? ENDS[mood] ?? 0 : 0;
      pip?.setPose(mood);
    },
    /** @param {[number, number, number]|null} at what he watches */
    look(at) {
      wanted = at;
    },
    /** @param {boolean} next */
    setCalm(next) {
      calm = next;
      if (calm) {
        land();
        fresh = true;
      }
      pip?.setCalm(next);
    },
    /** @param {number} dt */
    update(dt) {
      const holds = holding();
      if (holds) {
        // not in the middle of a cheer
        if (holds.shoves > shoves && pip?.pose !== 'jump') this.mood('heave');
        shoves = holds.shoves;
      }
      if (left > 0) {
        left -= dt;
        if (left <= 0) this.mood(null);
      }
      if (hop) {
        hop.t += dt;
        const k = Math.min(1, hop.t / hop.how.long);
        fly(k);
        if (k >= 1) land();
      }
      // In the air he has his paws under him.
      pip?.holds(Boolean(holds) && hop?.how !== WALK);
      if (!hop && !fresh && !calm && apart(wayToFace(), heading) > 0.01) leap(seat, ROUND);
      if (!hop) {
        heading = wayToFace();
        fresh = false;
        place(seat[0], holds && LEANS.has(pip?.pose ?? '') ? holds.lift : 0, seat[1], heading);
      }
      const leaning = LEANS.has(pip?.pose ?? '');
      look(wanted ?? (leaning ? [seat[0], CHILD.up, seat[1] + CHILD.front] : null));
      pip?.update(dt);
    },
    dispose() {
      land();
      drop();
    },
  };
}
