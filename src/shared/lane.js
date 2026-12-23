/**
 * @file The lane of the swimmers: one closed way round the floe and Pip with a
 * fixed number of places (contracts.js, `Lane`). Pure numbers. A stand-in from
 * package A0, an oval that nothing is measured against; package SW makes the
 * real one (docs/plan.md).
 */

/** @typedef {import('../contracts.js').FloePlan} FloePlan */
/** @typedef {import('../contracts.js').Lane} Lane */

/** At least so far apart, so far off the ice, and so fast. */
const APART = 1.55;
const OFF = 1.6;
const SPEED = 0.7;

/** @param {FloePlan} plan @returns {Lane} */
export function createLane(plan) {
  const rx = plan.half[0] + OFF;
  const rz = plan.half[1] + OFF;
  // Ramanujan's length of an oval.
  const length = Math.PI * (3 * (rx + rz) - Math.sqrt((3 * rx + rz) * (rx + 3 * rz)));
  const places = Math.floor(length / APART);
  const at = (place, t) => {
    const angle = ((place / places) + (t * SPEED) / length) * Math.PI * 2;
    return {
      x: Math.cos(angle) * rx,
      z: Math.sin(angle) * rz,
      ahead: Math.atan2(-Math.sin(angle) * rx, Math.cos(angle) * rz),
    };
  };
  return {
    length,
    places,
    at,
    free(taken, from, t) {
      let best = -1;
      let near = Infinity;
      for (let place = 0; place < places; place += 1) {
        if (taken.includes(place)) continue;
        const { x, z } = at(place, t);
        const off = Math.hypot(x - from[0], z - from[1]);
        if (off < near) [best, near] = [place, off];
      }
      return best;
    },
    landings(side) {
      const [x, z] = plan.half;
      const along = [-0.6, 0, 0.6];
      if (side === 'left' || side === 'right') {
        const out = (side === 'left' ? -1 : 1) * (x + OFF / 2);
        return along.map((k) => /** @type {[number, number]} */ ([out, k * z]));
      }
      const out = (side === 'back' ? -1 : 1) * (z + OFF / 2);
      return along.map((k) => /** @type {[number, number]} */ ([k * x, out]));
    },
  };
}
