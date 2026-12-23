/**
 * @file The shapes a penguin of the colony is made of that `engine/geo.js` has
 * none of: a body turned about its axis, and crisp markings that lie on it.
 * A place on the body is `(phi, y)`: radians round from the front, and height.
 */

import { BufferAttribute, BufferGeometry, LatheGeometry, Vector2 } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../engine/geo.js';

/** A little flatter from front to back than from side to side. */
export const FLAT = 0.93;

const triangles = (positions, normals, index, colour) => {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  geometry.setIndex(index);
  return paint(geometry, colour);
};

/** A strip of `rows` by `cols` squares whose corners `at(u, v)` gives, seen from outside. */
function sheet(cols, rows, at, colour) {
  const positions = [];
  const normals = [];
  const index = [];
  for (let j = 0; j <= rows; j += 1) {
    for (let i = 0; i <= cols; i += 1) {
      const { p, n } = at(i / cols, j / rows);
      positions.push(...p);
      normals.push(...n);
    }
  }
  const row = cols + 1;
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const a = j * row + i;
      index.push(a, a + 1, a + row + 1, a, a + row + 1, a + row);
    }
  }
  return triangles(positions, normals, index, colour);
}

/**
 * @param {number[][]} profile height and radius from under to over, as parts of `tall`
 * @param {number} tall @param {number} [wide] a factor on every radius
 */
export function surfaceOf(profile, tall, wide = 1) {
  const points = profile.map(([y, r]) => [y * tall, r * tall * wide]);
  /** The radius at height `y`. */
  function radius(y) {
    const i = points.findIndex(([h]) => h >= y);
    if (i <= 0) return i === 0 ? points[0][1] : 0;
    const [[a, ra], [b, rb]] = [points[i - 1], points[i]];
    return ra + ((rb - ra) * (y - a)) / (b - a || 1);
  }

  /** The point at `(phi, y)`, `lift` above the skin, and which way it faces. */
  function at(phi, y, lift = 0) {
    const r = radius(y) + lift;
    const step = tall * 0.03;
    const slope = (radius(y - step) - radius(y + step)) / (2 * step);
    const length = Math.hypot(1, slope);
    return {
      p: [Math.sin(phi) * r, y, Math.cos(phi) * r * FLAT],
      n: [Math.sin(phi) / length, slope / length, Math.cos(phi) / length],
    };
  }

  /** The body in one colour, all of it or what lies between two heights. @param {number} sides round about */
  function body(sides, colour, from = 0, to = 1) {
    const end = (part) => (part <= 0 ? points[0] : part >= 1 ? points[points.length - 1] : [part * tall, radius(part * tall)]);
    const [under, over] = [end(from), end(to)];
    const between = points.filter(([y]) => y > under[0] + 1e-4 && y < over[0] - 1e-4);
    const lathe = new LatheGeometry([under, ...between, over].map(([y, r]) => new Vector2(r, y)), sides);
    lathe.deleteAttribute('uv');
    lathe.deleteAttribute('normal');
    lathe.scale(1, 1, FLAT);
    const geometry = mergeVertices(lathe, 1e-4);
    lathe.dispose();
    geometry.computeVertexNormals();
    return paint(geometry, colour);
  }

  /**
   * A marking between the angles `from` and `to`, and between the heights
   * `low(u)` and `high(u)` for `u` from 0 to 1 across. Heights are parts of `tall`.
   * @param {{ from: number, to: number, low: (u: number) => number, high: (u: number) => number,
   *           cols: number, rows: number, lift?: number }} where
   */
  function patch({ from, to, low, high, cols, rows, lift = 0.012 }, colour) {
    return sheet(cols, rows, (across, v) => {
      // A mirrored marking has `to` before `from`: walked the other way, it still faces out.
      const u = to < from ? 1 - across : across;
      const bottom = low(u) * tall;
      return at(from + (to - from) * u, bottom + (high(u) * tall - bottom) * v, lift * tall);
    }, colour);
  }

  /** How far from the point `[0, cy, 0]` the skin lies in direction `d`. */
  function reach(cy, d) {
    let near = 0;
    let far = tall;
    for (let i = 0; i < 24; i += 1) {
      const mid = (near + far) / 2;
      const y = cy + d[1] * mid;
      if (Math.hypot(d[0] * mid, (d[2] * mid) / FLAT) < radius(y)) near = mid;
      else far = mid;
    }
    return near;
  }

  /**
   * A band over the top of the head, from one side to the other: at `u` it lies at
   * the angle from upright `across(u)`, between `back(u)` and `front(u)` forward.
   * @param {{ cy: number, across: (u: number) => number, back: (u: number) => number,
   *           front: (u: number) => number, cols: number, rows: number, lift?: number }} where
   */
  function crown({ cy, across, back, front, cols, rows, lift = 0.014 }, colour) {
    return sheet(cols, rows, (u, v) => {
      const a = across(u);
      const z = front(u) + (back(u) - front(u)) * v;
      const length = Math.hypot(1, z);
      const d = [Math.sin(a) / length, Math.cos(a) / length, z / length];
      const s = reach(cy * tall, d) + lift * tall;
      return { p: [d[0] * s, cy * tall + d[1] * s, d[2] * s], n: d };
    }, colour);
  }

  return { tall, radius, at, body, patch, crown };
}
