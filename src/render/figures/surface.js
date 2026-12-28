/**
 * @file The shapes a penguin is made of that `engine/geo.js` has none of: a body
 * turned about its axis, and crisp patches that lie on it (its belly and face).
 */

import { BufferAttribute, BufferGeometry, LatheGeometry, Vector2 } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../engine/geo.js';

/** Height and radius of the body and head, from under to over. */
const PROFILE = [
  [0.035, 0], [0.048, 0.135], [0.095, 0.228], [0.175, 0.278], [0.29, 0.29], [0.42, 0.262],
  [0.52, 0.222], [0.59, 0.21], [0.68, 0.228], [0.77, 0.202], [0.85, 0.137], [0.895, 0],
];
/** A little flatter from front to back than from side to side. */
const FLAT = 0.93;

/** The radius of the body at height `y`. */
function radiusAt(y) {
  const i = PROFILE.findIndex(([h]) => h >= y);
  if (i <= 0) return 0;
  const [[a, ra], [b, rb]] = [PROFILE[i - 1], PROFILE[i]];
  return ra + ((rb - ra) * (y - a)) / (b - a);
}

/**
 * @param {number} sides round about
 * @param {number[]} keep which heights of the profile, from 0 to 11
 */
export function body(sides, keep, colour) {
  const lathe = new LatheGeometry(keep.map((i) => new Vector2(PROFILE[i][1], PROFILE[i][0])), sides);
  lathe.deleteAttribute('uv');
  lathe.deleteAttribute('normal');
  lathe.scale(1, 1, FLAT);
  const geometry = mergeVertices(lathe, 1e-4);
  lathe.dispose();
  geometry.computeVertexNormals();
  return paint(geometry, colour);
}

/**
 * An oval on the front of the body: centred `turn` radians round from the front
 * at height `y`, `wide` radians and `high` to each side. It lies a hair above.
 * With a `slant` it leans: it drops that much in height for every radian away
 * from the front, to the right when `turn` is positive and to the left when not.
 * @param {{ turn?: number, y: number, wide: number, high: number, lift?: number, slant?: number }} where
 * @param {number[]} fine corners round about, and rings from the middle
 */
export function bodyPatch({ turn = 0, y, wide, high, lift = 0.013, slant = 0 }, fine, colour) {
  const [corners, rings] = fine;
  const positions = [];
  const normals = [];
  const index = [];
  const push = (ring, k) => {
    const angle = (k / corners) * Math.PI * 2;
    const phi = turn + (Math.cos(angle) * wide * ring) / rings;
    const h = y + (Math.sin(angle) * high * ring) / rings - slant * Math.sign(turn) * (phi - turn);
    const r = radiusAt(h) + lift;
    positions.push(Math.sin(phi) * r, h, Math.cos(phi) * r * FLAT);
    // How steeply the body narrows here.
    const slope = (radiusAt(h - 0.03) - radiusAt(h + 0.03)) / 0.06;
    const length = Math.hypot(1, slope);
    normals.push(Math.sin(phi) / length, slope / length, Math.cos(phi) / length);
  };
  push(0, 0);
  for (let ring = 1; ring <= rings; ring += 1) {
    for (let k = 0; k < corners; k += 1) push(ring, k);
  }
  const at = (ring, k) => 1 + (ring - 1) * corners + (k % corners);
  for (let k = 0; k < corners; k += 1) {
    index.push(0, at(1, k), at(1, k + 1));
    for (let ring = 1; ring < rings; ring += 1) {
      index.push(at(ring, k), at(ring + 1, k), at(ring + 1, k + 1), at(ring, k), at(ring + 1, k + 1), at(ring, k + 1));
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  geometry.setIndex(index);
  return paint(geometry, colour);
}
