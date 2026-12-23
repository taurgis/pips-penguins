/**
 * @file Shapes of ice that every place uses: the outline of a floe from its
 * spots, the slab below an outline, the marks on top and the plain stand-ins of
 * what lies on the floe. All have the attributes of engine/geo.js, so the kit can
 * merge them. An outline is a closed list of points [x, z, outX, outZ], clockwise
 * seen from above, each with the direction that points away from the ice.
 */

import {
  BufferAttribute, BufferGeometry, CircleGeometry, Color, ShapeUtils, Vector2,
} from 'three';
import { blob, box, merge, paint, slab } from '../engine/geo.js';
import { SQUARE, WOBBLE } from './anchors.js';

/** Numbers that are the same on every visit, from 0 up to 1. */
export function random(seed) {
  let a = Math.floor(seed * 1000) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ outlines */

/** The corners round a set of squares on a grid, as grid points, clockwise from above. */
function corners(has, columns, rows) {
  /** @type {Map<string, { to: [number, number], d: [number, number] }>} */
  const edges = new Map();
  const put = (i, j, di, dj) => edges.set(`${i},${j}`, { to: [i + di, j + dj], d: [di, dj] });
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < columns; i += 1) {
      if (!has(i, j)) continue;
      if (!has(i, j - 1)) put(i, j, 1, 0);
      if (!has(i + 1, j)) put(i + 1, j, 0, 1);
      if (!has(i, j + 1)) put(i + 1, j + 1, -1, 0);
      if (!has(i - 1, j)) put(i, j + 1, 0, -1);
    }
  }
  const first = edges.keys().next().value;
  const found = [];
  let key = first;
  let before = null;
  do {
    const { to, d } = edges.get(key);
    const at = key.split(',').map(Number);
    if (before) {
      if (before[0] !== d[0] || before[1] !== d[1]) found.push({ at, from: before, to: d });
    }
    before = d;
    key = `${to[0]},${to[1]}`;
  } while (key !== first);
  // Whether the walk started on a corner.
  const start = edges.get(first).d;
  if (before[0] !== start[0] || before[1] !== start[1]) found.unshift({ at: first.split(',').map(Number), from: before, to: start });
  return found;
}

/** The direction away from the ice of a side that runs in direction `d`. */
const away = ([x, z]) => [z, -x];

/**
 * Round the corners of a polygon with square corners and cut its sides into
 * short pieces.
 * @param {{ x: number, z: number, from: number[], to: number[] }[]} points
 * @param {{ out?: number, in?: number, step?: number, arc?: number }} [round]
 */
function rounded(points, { out = 0.42, in: inner = 0.2, step = 0.3, arc = 5 } = {}) {
  const n = points.length;
  const length = (i) => Math.hypot(points[(i + 1) % n].x - points[i].x, points[(i + 1) % n].z - points[i].z);
  const radius = points.map((point, i) => {
    const convex = point.from[0] * point.to[1] - point.from[1] * point.to[0] > 0;
    return { convex, r: Math.min(convex ? out : inner, length(i) / 2, length((i + n - 1) % n) / 2) };
  });
  const loop = [];
  points.forEach((point, i) => {
    const { convex, r } = radius[i];
    const [ax, az] = point.from;
    const [nx, nz] = away(point.from);
    const sign = convex ? 1 : -1;
    const cx = point.x - ax * r - sign * nx * r;
    const cz = point.z - az * r - sign * nz * r;
    for (let k = 0; k <= arc; k += 1) {
      const angle = (k / arc) * (Math.PI / 2);
      const ux = nx * Math.cos(angle) + sign * ax * Math.sin(angle);
      const uz = nz * Math.cos(angle) + sign * az * Math.sin(angle);
      loop.push([cx + sign * ux * r, cz + sign * uz * r, ux, uz]);
    }
    const [dx, dz] = point.to;
    const [sx, sz] = away(point.to);
    const next = (i + 1) % n;
    const straight = length(i) - r - radius[next].r;
    const pieces = Math.floor(straight / step);
    for (let k = 1; k <= pieces; k += 1) {
      const along = r + (straight * k) / (pieces + 1);
      loop.push([point.x + dx * along, point.z + dz * along, sx, sz]);
    }
  });
  return loop;
}

/** Waves the edge in and out. A whole number of waves fits round it. */
export function wobble(loop, seed, size = WOBBLE) {
  const along = [0];
  for (let i = 1; i <= loop.length; i += 1) {
    const [a, b] = [loop[i - 1], loop[i % loop.length]];
    along.push(along[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = along[loop.length];
  const turns = (length) => (Math.PI * 2 * Math.max(1, Math.round(total / length))) / total;
  const [slow, fast] = [turns(2.3), turns(0.95)];
  return loop.map(([x, z, nx, nz], i) => {
    const off = size * (0.65 * Math.sin(along[i] * slow + seed) + 0.35 * Math.sin(along[i] * fast + seed * 2.7));
    return [x + nx * off, z + nz * off, nx, nz];
  });
}

/**
 * The outline of one floe, round all spots that have ice. A spot that is bitten
 * out inside the floe keeps its ice.
 * @param {{ columns: number, rows: number, bitten(i: number, j: number): boolean,
 *           corner: [number, number] }} floe `corner`: where the back left of its spots' squares is
 * @param {Parameters<typeof rounded>[1]} [round]
 */
export function floeOutline({ columns, rows, bitten, corner: [x0, z0] }, round) {
  // Bites are those that can be reached from outside.
  const open = new Set();
  const queue = [];
  const reach = (i, j) => {
    if (i < 0 || j < 0 || i >= columns || j >= rows || open.has(j * columns + i) || !bitten(i, j)) return;
    open.add(j * columns + i);
    queue.push([i, j]);
  };
  for (let i = 0; i < columns; i += 1) for (const j of [0, rows - 1]) reach(i, j);
  for (let j = 0; j < rows; j += 1) for (const i of [0, columns - 1]) reach(i, j);
  for (let n = 0; n < queue.length; n += 1) {
    const [i, j] = queue[n];
    reach(i - 1, j);
    reach(i + 1, j);
    reach(i, j - 1);
    reach(i, j + 1);
  }
  const has = (i, j) => i >= 0 && j >= 0 && i < columns && j < rows && !open.has(j * columns + i);
  const points = corners(has, columns, rows).map(({ at: [i, j], from, to }) => (
    { x: x0 + i * SQUARE.x * 2, z: z0 + j * SQUARE.z * 2, from, to }));
  return rounded(points, round);
}

/** The outline of a rounded rectangle, for a small floe. */
export function rectOutline(x, z, halfX, halfZ, round = { out: 0.3 }) {
  const corner = (px, pz, from, to) => ({ x: px, z: pz, from, to });
  return rounded([
    corner(x - halfX, z - halfZ, [0, -1], [1, 0]),
    corner(x + halfX, z - halfZ, [1, 0], [0, 1]),
    corner(x + halfX, z + halfZ, [0, 1], [-1, 0]),
    corner(x - halfX, z + halfZ, [-1, 0], [0, -1]),
  ], round);
}

/* -------------------------------------------------------------------- slabs */

function geometryOf(position, colors, index) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(position.length / 3), 1));
  return geometry;
}

/** The flat top inside an outline, with the normal straight up. */
function lid(outline, inset, y, colour) {
  const points = outline.map(([x, z, nx, nz]) => new Vector2(x - nx * inset, z - nz * inset));
  const { r, g, b } = new Color(colour);
  const position = [];
  const colors = [];
  for (const p of points) {
    position.push(p.x, y, p.y);
    colors.push(r, g, b);
  }
  const index = [];
  for (const [i, j, k] of ShapeUtils.triangulateShape(points, [])) {
    const [a, b2, c] = [points[i], points[j], points[k]];
    // Towards the sky: z grows downwards on the map.
    const up = (b2.y - a.y) * (c.x - a.x) - (b2.x - a.x) * (c.y - a.y) > 0;
    index.push(i, up ? j : k, up ? k : j);
  }
  return geometryOf(position, colors, index);
}

/** The band round an outline through `rings`, from the top down. */
function skirt(outline, rings) {
  const position = [];
  const colors = [];
  const index = [];
  const colour = new Color();
  for (const { inset, y, color } of rings) {
    colour.set(color);
    for (const [x, z, nx, nz] of outline) {
      position.push(x - nx * inset, y, z - nz * inset);
      colors.push(colour.r, colour.g, colour.b);
    }
  }
  const n = outline.length;
  for (let ring = 0; ring < rings.length - 1; ring += 1) {
    for (let i = 0; i < n; i += 1) {
      const a = ring * n + i;
      const b = ring * n + ((i + 1) % n);
      index.push(a, b, b + n, a, b + n, a + n);
    }
  }
  return geometryOf(position, colors, index);
}

/**
 * A slab of ice below an outline, its top at y = 0.
 * @param {number[][]} outline
 * @param {{ top: string, rim: string, wall: string, foot: string }} ice
 * @param {number} keel how far down it goes
 */
export function iceSlab(outline, ice, keel) {
  const bevel = 0.08;
  return [
    lid(outline, bevel, 0, ice.top),
    skirt(outline, [
      { inset: bevel, y: 0, color: ice.top },
      { inset: 0.015, y: -0.025, color: ice.rim },
      { inset: 0, y: -bevel - 0.03, color: ice.rim },
      { inset: 0.01, y: -0.2, color: ice.wall },
      { inset: 0, y: -0.55, color: ice.wall },
      { inset: 0.18, y: -keel, color: ice.foot },
    ]),
  ];
}

/* ------------------------------------------------------------- on the floe */

/** A flat ellipse on the ice, `lift` above it. */
export function disc(x, z, rx, rz, colour, lift, sides) {
  const geometry = new CircleGeometry(1, sides);
  geometry.deleteAttribute('uv');
  geometry.rotateX(-Math.PI / 2).scale(rx, 1, rz).translate(x, lift, z);
  return paint(geometry, colour);
}

/** A flat rectangle on the ice. */
export function patch(x, z, wide, deep, colour, lift) {
  const geometry = lid(rectOutline(x, z, wide / 2, deep / 2, { out: 0.12, step: 9, arc: 2 }), 0, lift, colour);
  return geometry;
}

/**
 * The plain stand-in of what lies on a spot, until the package of its idea makes
 * the real one: a heap of soft snow with footprints, a tall block of blue ice, a
 * dark hole with a pale rim. They read in grey by their shape and lightness.
 * @returns {Record<'snow'|'block'|'hole', (d: any, x: number, z: number) => any[]>}
 */
export const STAND_INS = {
  snow: (d, x, z) => [
    disc(x, z, 0.48, 0.53, '#86b4d8', 0.012, d.sides + 8),
    disc(x, z, 0.41, 0.45, '#f2f9ff', 0.016, d.sides + 8),
    // A rim of soft lumps, so that it shows round whoever stands in it.
    ...[0, 1, 2, 3, 4, 5, 6].map((k) => {
      const angle = (k / 7) * Math.PI * 2 + 0.4;
      const r = 0.13 + 0.025 * (k % 3);
      return blob({ c: [x + Math.cos(angle) * 0.33, 0.015, z + Math.sin(angle) * 0.37], r: [r, r * 0.8, r], seg: d.small }, '#ffffff');
    }),
    disc(x - 0.07, z + 0.04, 0.055, 0.085, '#6f9fc6', 0.022, 8),
    disc(x + 0.1, z + 0.16, 0.055, 0.085, '#6f9fc6', 0.022, 8),
  ],
  block: (d, x, z) => [
    disc(x, z + 0.04, 0.45, 0.46, '#8fb4cf', 0.012, d.sides + 4),
    d.box ? box({ c: [x, 0.25, z], size: [0.68, 0.48, 0.66], radius: 0.07, detail: d }, '#4f98cd')
      : slab({ c: [x, 0.25, z], size: [0.68, 0.48, 0.66] }, '#4f98cd'),
    d.box ? box({ c: [x - 0.06, 0.61, z - 0.05], size: [0.4, 0.26, 0.4], radius: 0.05, detail: d }, '#8cc6ea')
      : slab({ c: [x - 0.06, 0.61, z - 0.05], size: [0.4, 0.26, 0.4] }, '#8cc6ea'),
  ],
  hole: (d, x, z) => [
    disc(x, z, 0.44, 0.47, '#ffffff', 0.012, d.sides + 8),
    disc(x, z, 0.38, 0.41, '#5c93b8', 0.016, d.sides + 8),
    disc(x, z + 0.035, 0.33, 0.34, '#12324f', 0.02, d.sides + 8),
  ],
};

/* -------------------------------------------------------------- far scenery */

/** A rounded iceberg with one or two peaks, about `size` wide, standing on y = 0. */
export function berg(d, rnd, size, colour) {
  const peak = (lean) => (v, u) => {
    const up = Math.max(0, u.y);
    v.x += lean * up * up * size;
    v.y *= 1 + 0.6 * up * up * up;
    v.multiplyScalar(1 + 0.09 * Math.sin(u.x * 5 + u.z * 4 + size));
  };
  const lump = (dx, dz, r, high) => blob({
    c: [dx * size, 0, dz * size], r: [r * size, high * size, r * size * 0.8], seg: d.mid, shape: peak((rnd() - 0.5) * 0.3), rot: [0, rnd() * 3, 0],
  }, colour);
  return [lump(0, 0, 0.62, 0.5), lump(0.45, 0.22, 0.42, 0.28), lump(-0.42, 0.18, 0.36, 0.2)];
}

/** Shapes glued into one, with the way the ink line grows. */
export const glue = (parts) => merge(parts.flat());
