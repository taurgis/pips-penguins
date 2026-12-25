/**
 * @file Where something that lies on a spot is while its floe leans: the matrix of one instance. The
 * floe turns about its middle as the object of the place kit does.
 */

import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { planOf, spotAt } from '../../shared/floe.js';

/** @typedef {import('../../contracts.js').Level} Level */

const floe = new Matrix4();
const matrix = new Matrix4();
const local = new Matrix4();
const turn = new Quaternion();
const lean = new Euler();
const place = new Vector3();
const size = new Vector3();
const still = new Quaternion();
const ONE = new Vector3(1, 1, 1);

/** The spots of a level that hold `letter` on the floor, numbered row by row. */
export const spotsOf = (/** @type {Level} */ level, /** @type {string} */ letter) => [...(level.floor?.join('') ?? '')]
  .flatMap((ground, spot) => (ground === letter ? [spot] : []));

/** @param {Level} level */
export function createSpots(level) {
  const { floes } = planOf(level);
  const width = level.rows[0].length;
  const floeOf = (/** @type {number} */ spot) => (level.floes && spot % width >= width / 2 ? 1 : 0);

  /** The matrix of a thing at [x, z] on floe `n`, scaled. @param {Matrix4} out */
  function at(out, n, x, z, leans, sx = 1, sy = 1, sz = 1) {
    const { middle } = floes[n];
    const tip = leans?.[n];
    floe.compose(place.set(middle, tip?.y ?? 0, 0), turn.setFromEuler(lean.set(tip?.x ?? 0, 0, tip?.z ?? 0)), ONE);
    local.compose(place.set(x - middle, 0, z), still, size.set(sx, sy, sz));
    return out.multiplyMatrices(floe, local);
  }

  return {
    floeOf,
    /**
     * @param {Matrix4} out @param {number} spot @param {import('../../contracts.js').Lean[]} [leans]
     * @param {number} [sx] @param {number} [sy] @param {number} [sz]
     */
    matrix(out, spot, leans, sx, sy, sz) {
      const [x, z] = spotAt(level, spot);
      return at(out, floeOf(spot), x, z, leans, sx, sy, sz);
    },
    /** The middle of a spot in the world, `up` above its ice. @param {Vector3} out */
    world(out, spot, leans, up = 0) {
      return out.set(0, up, 0).applyMatrix4(this.matrix(matrix, spot, leans));
    },
  };
}
