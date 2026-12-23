/**
 * @file Who swims in which place of the lane. Numbers only: no Three.js and no
 * DOM. A stand-in from package A0 that gives each swimmer a free place; package
 * SW adds diving, ducking and climbing out, and measures that nobody passes
 * through anybody (docs/plan.md).
 */

/** @param {import('../../contracts.js').Lane} lane */
export function createSwim(lane) {
  /** @type {Map<number, number>} the number of a figure to its place */
  const places = new Map();
  return {
    /** @param {number} id @param {[number, number]} from where it came down @param {number} t */
    join(id, from, t) {
      if (!places.has(id)) places.set(id, lane.free([...places.values()], from, t));
    },
    /** @param {number} id */
    leave(id) {
      places.delete(id);
    },
    /** @param {number} id @param {number} t @returns {{ x: number, z: number, ahead: number } | null} */
    at(id, t) {
      const place = places.get(id);
      return place === undefined ? null : lane.at(place, t);
    },
    clear() {
      places.clear();
    },
  };
}
