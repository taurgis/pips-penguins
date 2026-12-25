/**
 * @file Everybody in the sea: who has which place of the lane, how they lie there, and who goes under
 * for a moment because somebody comes down beside them. Times are absolute, so that a whole turn can
 * be planned ahead and then played: a swimmer exists from the moment they join until they leave.
 *
 * Whoever comes in takes the free place nearest to where they landed and goes there **under water**,
 * along the lane, so that they never swim through somebody who is already there; they come up in their
 * place.
 */

import { WATER } from '../../shared/floe.js';
import { clamp, ease } from './pose.js';

/** @typedef {import('../../contracts.js').Pose} Pose */
/** @typedef {ReturnType<typeof import('../../shared/lane.js').createLane>} Lane */
/** @typedef {{ x: number, z: number, t: number }} Landing  `t`: when the body meets the water */
/**
 * @typedef {{ place: number, join: number, up: number, down: number, from: number, leave: number }} Swimmer
 * `join`: in the water from here on. `up`: at their place and coming up. `from`: how far along the
 * lane they went in. `down`: the lane distance they go under water.
 */

/** A swimmer lies forward by this much, and their middle is at this height of their body. */
export const SWIM_PITCH = 1.15;
const MIDDLE = 0.6;
/** How far a swimmer goes down to be out of sight. */
const DEEP = 1.4;
/** Under water they make this many units a second to their place, and need this long to come up. */
const UNDERWAY = 3.5;
const RISE = 0.45;
/** In this many seconds they make room for Pip's cheer. */
const GIVE_WAY = 0.4;
/** Somebody coming down within this distance sends a swimmer under; all the way inside the inner one. */
const DUCK_NEAR = 1.6;
const DUCK_FAR = 2.1;
/** A splash is remembered this long: a whole turn is planned ahead and then played, and nothing in it may be forgotten. */
const KEPT_S = 30;

/** How far under somebody who lands at `tau` = 0 is sent, 0 to 1. */
const dip = (/** @type {number} */ tau) => (tau < -0.45 ? ease((tau + 0.8) / 0.35) : ease((0.95 - tau) / 0.45));

/**
 * @param {Lane} lane
 * @param {{ calm?: boolean }} [options] calm: they lie still in their places
 */
export function createSwim(lane, { calm = false } = {}) {
  /** @type {Map<number, Swimmer>} */
  const swimmers = new Map();
  /** @type {Landing[]} */
  let landings = [];
  /** Since when they give way to Pip's cheer, or null. */
  let gave = /** @type {number|null} */ (null);
  /** How far out of his way they are, 0 to 1: quick off the mark, because he swings round at once. */
  const wide = (/** @type {number} */ t) => (gave === null ? 0 : calm ? 1 : 1 - (1 - clamp((t - gave) / GIVE_WAY)) ** 2);
  let party = false;
  const clock = (/** @type {number} */ t) => (calm ? 0 : t);

  const taken = () => [...swimmers.values()].map((s) => s.place);

  /** The distance along the lane from `a` to `b`, the short way, with a sign. */
  const way = (/** @type {number} */ a, /** @type {number} */ b) => {
    const d = (((b - a) % lane.length) + lane.length) % lane.length;
    return d > lane.length / 2 ? d - lane.length : d;
  };

  /** How far under somebody at (x, z) has to be at `t`. */
  function ducked(/** @type {number} */ x, /** @type {number} */ z, /** @type {number} */ t, /** @type {Landing[]} */ more) {
    let deep = 0;
    for (const list of [landings, more]) {
      for (const land of list) {
        const tau = t - land.t;
        if (tau < -0.8 || tau > 0.95) continue;
        const near = ease((DUCK_FAR - Math.hypot(land.x - x, land.z - z)) / (DUCK_FAR - DUCK_NEAR));
        deep = Math.max(deep, dip(tau) * near);
      }
    }
    return deep;
  }

  /** @returns {Pose} a swimmer in the lane, `deep` under, with their middle over (x, z) */
  function lying(x, z, ahead, t, deep, id) {
    const beat = clock(t) * 3.2 + id * 1.7;
    const leap = party && !calm ? Math.max(0, Math.sin(beat)) : 0;
    const pitch = SWIM_PITCH - (leap ? Math.cos(beat) * 0.55 : 0);
    const roll = calm ? 0 : Math.sin(clock(t) * 2 + id) * 0.08;
    const back = MIDDLE * Math.sin(pitch);
    const under = deep * DEEP;
    return {
      x: x - Math.sin(ahead) * back,
      y: WATER + 0.02 + (calm ? 0 : Math.sin(clock(t) * 2.2 + id) * 0.03) + leap * 0.75 - under,
      z: z - Math.cos(ahead) * back,
      turn: ahead, tilt: [pitch, roll], how: leap ? 'leap' : 'swim',
      k: leap ? (beat % (Math.PI * 2)) / Math.PI : (clock(t) * 0.8 + id * 0.3) % 1,
      under,
    };
  }

  /**
   * Where somebody is at `t`, or null when they are not in the sea then.
   * @param {number} id @param {number} t @param {Landing[]} [more] landings that are being planned
   * @returns {Pose|null}
   */
  function pose(id, t, more = []) {
    const s = swimmers.get(id);
    if (!s || t < s.join || t >= s.leave) return null;
    if (t < s.up) {
      // out of sight on the way to their place
      const k = clamp((t - s.join) / Math.max(1e-3, s.up - s.join));
      const spot = lane.ride(s.from + s.down * k, wide(t));
      return lying(spot.x, spot.z, spot.ahead, t, 1, id);
    }
    const spot = lane.at(s.place, clock(t), wide(t));
    const rising = 1 - ease((t - s.up) / RISE);
    return lying(spot.x, spot.z, spot.ahead, t, Math.max(rising, ducked(spot.x, spot.z, t, more)), id);
  }

  return {
    lane,
    pose,
    /** The landings of the divers of a turn, so that whoever swims there goes under. */
    splash(/** @type {Landing} */ land) {
      landings.push(land);
      landings = landings.filter((old) => old.t > land.t - KEPT_S);
    },
    get landings() { return landings; },
    /** @param {number} id @param {[number, number]} from where they went in @param {number} t when */
    join(id, from, t) {
      const old = swimmers.get(id);
      if (old && old.leave > t) return;
      swimmers.delete(id);
      const s = lane.nearest(from[0], from[1]);
      // the free place that is nearest along the lane by the time they are there
      let place = -1;
      let best = Infinity;
      const used = taken();
      for (let p = 0; p < lane.places; p += 1) {
        if (used.includes(p)) continue;
        const d = Math.abs(way(s, lane.arc(p, clock(t + 0.8))));
        if (d < best) [best, place] = [d, p];
      }
      const time = 0.15 + best / UNDERWAY;
      // the way there is measured to where the place will be on arrival
      const down = way(s, lane.arc(place, clock(t + time)));
      swimmers.set(id, { place, join: t, up: t + time, down, from: s, leave: Infinity });
    },
    /** Out of the sea from `t` on. @param {number} id @param {number} [t] */
    leave(id, t = -Infinity) {
      const s = swimmers.get(id);
      if (!s) return;
      if (t === -Infinity) swimmers.delete(id);
      else s.leave = t;
    },
    /**
     * Everything that was planned has happened, or a finger did not wait: exactly these swim, each
     * in a place of their own, on top of the water.
     * @param {number[]} ids @param {number} t
     */
    settle(ids, t) {
      landings = [];
      for (const [id, s] of swimmers) {
        if (!ids.includes(id) || s.leave <= t) swimmers.delete(id);
        else Object.assign(s, { join: -Infinity, up: -Infinity, leave: Infinity });
      }
      for (const id of ids) {
        if (swimmers.has(id)) continue;
        let place = 0;
        const used = taken();
        while (used.includes(place)) place += 1;
        swimmers.set(id, { place, join: -Infinity, up: -Infinity, down: 0, from: 0, leave: Infinity });
      }
    },
    /** Who is in the sea, or on the way there. */
    ids: () => [...swimmers.keys()],
    /** The party after a level: now and then somebody leaps. */
    party(/** @type {boolean} */ on) { party = on; },
    /** From `t` on those who pass Pip swim round his cheer; null: in the lane as it is. */
    giveWay(/** @type {number|null} */ t) { gave = t; },
    clear() {
      swimmers.clear();
      landings = [];
      party = false;
      gave = null;
    },
    /** For the stand-in board of A0: where somebody swims, without the lie of the body. */
    at: (/** @type {number} */ id, /** @type {number} */ t) => {
      const s = pose(id, t);
      return s && { x: s.x, z: s.z, ahead: s.turn };
    },
  };
}
