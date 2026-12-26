/**
 * @file The lane of the swimmers: one closed way round the floe and Pip with a fixed number of places
 * (contracts.js, `Lane`). Everybody in it swims the same way at the same speed, each in a place of
 * their own, so nobody swims into anybody. Pure numbers. A rounded rectangle that stays close to the
 * ice at the sides, where a phone has no room, and passes in front of Pip's floes.
 */

import { HOLD_FRONT, HOLD_OUT } from './floe.js';

/** @typedef {import('../contracts.js').FloePlan} FloePlan */
/** @typedef {import('../contracts.js').Lane} Lane */
/** @typedef {import('../contracts.js').Tip} Tip */

/** From the edge of the ice to the middle of the lane: at the sides and at the back. */
export const OFF_SIDE = 0.8;
const OFF_BACK = 0.9;
/** From Pip's floes to the middle of the lane. A swimmer is half a unit wide. */
const OFF_PIP = 0.8;
const CORNER = 1.2;
/** Where the lane keeps close to the sides it turns tighter, or its corners would come closer to the
 *  corners of the ice than its sides do. */
const CORNER_CLOSE = 0.9;
/** Places are this far apart when there is room, and never closer than `NEAR`. */
const APART = 1.55;
const NEAR = 1.45;
export const SPEED = 0.7;
/** Spare places beyond the number of penguins. */
const SPARE = 2;
/** Where a diver can come down on the side and at the back: points this far apart along the lane. */
const BETWEEN = 0.45;
/** At the party Pip turns his flank to the child and leaps: from where he stands to the middle of a
 *  swimmer who passes him, leaping too, this far keeps them apart. */
const CHEER_ROOM = 1.45;
/** Swimmers give way as far as that from this far behind where he stands to this far in front of it,
 *  and come back to the lane over `EASE`. */
const BERTH = Object.freeze({ behind: 1.3, before: 0.8, ease: 1.2 });
const ease = (/** @type {number} */ k) => k * k * (3 - 2 * k);

const clamp = (/** @type {number} */ v) => Math.max(0, Math.min(1, v));

/** @param {FloePlan} plan */
function shape(plan) {
  const [hx, hz] = plan.half;
  const seatZ = Math.max(...Object.values(plan.seats).map(([, z]) => z));
  const need = ((plan.swimmers ?? 0) + SPARE) * NEAR;
  const left = -(hx + (plan.aside ?? OFF_SIDE));
  const front = seatZ + (plan.seat?.[1] ?? 0.6) + OFF_PIP;
  let back = -(hz + OFF_BACK);
  const corner = plan.aside ? CORNER_CLOSE : CORNER;
  const round = (8 - 2 * Math.PI) * corner;
  const length = () => 2 * (-2 * left) + 2 * (front - back) - round;
  // More penguins than the lane holds: it swings out further at the back.
  if (length() < need) back -= (need - length()) / 2;
  return { left, right: -left, back, front, corner, length: length() };
}

/** @param {FloePlan} plan */
export function createLane(plan) {
  const { left, right, back, front, corner, length } = shape(plan);
  const sx = right - left - 2 * corner;
  const sz = front - back - 2 * corner;
  const quarter = (corner * Math.PI) / 2;
  const places = Math.max((plan.swimmers ?? 0) + SPARE, Math.floor(length / APART));

  /** The point after `s` units, counted from the middle at the back, to the right. @returns {[number, number]} */
  function along(s) {
    let q = (((s + sx / 2) % length) + length) % length;
    const turn = (cx, cz, a) => /** @type {[number, number]} */ ([cx + Math.sin(a) * corner, cz - Math.cos(a) * corner]);
    if (q < sx) return [left + corner + q, back];
    q -= sx;
    if (q < quarter) return turn(right - corner, back + corner, q / corner);
    q -= quarter;
    if (q < sz) return [right, back + corner + q];
    q -= sz;
    if (q < quarter) return turn(right - corner, front - corner, q / corner + Math.PI / 2);
    q -= quarter;
    if (q < sx) return [right - corner - q, front];
    q -= sx;
    if (q < quarter) return turn(left + corner, front - corner, q / corner + Math.PI);
    q -= quarter;
    if (q < sz) return [left, front - corner - q];
    return turn(left + corner, back + corner, (q - sz) / corner + Math.PI * 1.5);
  }

  /** How far along the lane a place is at time `t`. */
  const arc = (/** @type {number} */ place, /** @type {number} */ t) => (place * length) / places + t * SPEED;

  // Where the lane passes Pip too closely for his cheer, at one side of him or the other.
  const berths = Object.values(plan.seats).map(([x, z]) => {
    const two = Object.keys(plan.seats).length > 1;
    const out = Math.abs(x) + (two ? HOLD_OUT : 0);
    return { side: Math.sign(x), z: two ? plan.half[1] + HOLD_FRONT : z, by: Math.max(0, out + CHEER_ROOM - right) };
  }).filter((berth) => berth.side && berth.by);

  /** The point after `s` units, moved out round Pip as far as `wide` (0 to 1) says. @returns {[number, number]} */
  function around(/** @type {number} */ s, /** @type {number} */ wide) {
    const [x, z] = along(s);
    let out = 0;
    for (const { side, z: at, by } of wide ? berths : []) {
      // only the side of the lane and its corners, on the side where he is
      const sideways = clamp((x * side - (right - corner)) / corner);
      const past = Math.max(at - BERTH.behind - z, z - at - BERTH.before, 0);
      out += side * by * ease(sideways) * ease(clamp(1 - past / BERTH.ease));
    }
    return [x + out * wide, z];
  }

  /** The place on the lane, and which way it goes there: `ahead` is an angle about the upright.
   * @param {number} s @param {number} [wide] 0 to 1: how far they give way to Pip's cheer */
  function ride(s, wide = 0) {
    const [x, z] = around(s, wide);
    const [x0, z0] = around(s - 0.55, wide);
    const [x1, z1] = around(s + 0.55, wide);
    return { x, z, ahead: Math.atan2(x1 - x0, z1 - z0) };
  }

  const at = (/** @type {number} */ place, /** @type {number} */ t, /** @type {number} */ wide = 0) => ride(arc(place, t), wide);

  /** The distance along the lane to the point of it nearest to (x, z). */
  function nearest(/** @type {number} */ x, /** @type {number} */ z) {
    let best = 0;
    let near = Infinity;
    for (let s = 0; s < length; s += 0.2) {
      const [px, pz] = along(s);
      const off = Math.hypot(px - x, pz - z);
      if (off < near) [best, near] = [s, off];
    }
    return best;
  }

  /** @param {Tip} side the side where they come down @returns {[number, number][]} */
  function landings(side) {
    const [hx, hz] = plan.half;
    const span = (/** @type {number} */ a, /** @type {number} */ b) => {
      const n = Math.max(0, Math.floor((b - a) / BETWEEN));
      return Array.from({ length: n + 1 }, (_, i) => a + (n ? ((b - a) * i) / n : (b - a) / 2));
    };
    /** @type {[number, number][]} */
    const found = [];
    if (side === 'left' || side === null) for (const z of span(-hz, hz + 0.6)) found.push([left, z]);
    if (side === 'right' || side === null) for (const z of span(-hz, hz + 0.6)) found.push([right, z]);
    if (side === 'back') for (const x of span(-hx, hx)) found.push([x, -(hz + OFF_BACK)]);
    if (side === 'front') {
      // In the open water beside Pip's floes, never on them.
      const free = (/** @type {number} */ x) => Object.values(plan.seats)
        .every(([sx0]) => Math.abs(x - sx0) > (plan.seat?.[0] ?? 1) + 0.45);
      for (const x of span(left, right)) if (free(x)) found.push([x, hz + 1]);
      for (const z of span(hz + 0.6, front - corner)) found.push([left, z], [right, z]);
    }
    return found;
  }

  return {
    length,
    places,
    at,
    along,
    ride,
    arc,
    nearest,
    landings,
    /** The free place nearest to a point. @param {number[]} taken @param {[number, number]} from */
    free(taken, from, /** @type {number} */ t) {
      let best = -1;
      let near = Infinity;
      for (let place = 0; place < places; place += 1) {
        if (taken.includes(place)) continue;
        const [x, z] = along(arc(place, t));
        const off = Math.hypot(x - from[0], z - from[1]);
        if (off < near) [best, near] = [place, off];
      }
      return best;
    },
  };
}
