/**
 * @file What the humpback of the whale bay looks like (bay-whale.js moves it):
 * the body with its knobs, blowholes and small fin, the stock of the tail with
 * the flukes, the cloud it blows, and on the water the foam and the pale
 * flippers. +x is where its head points.
 */

import {
  BufferAttribute, BufferGeometry, Color, ShapeUtils, Vector2,
} from 'three';
import { blob, DETAIL, merge, paint, tube } from '../engine/geo.js';

const SKIN = { dark: '#20384e', light: '#3f627c' };
const PALE = '#e9f4f2';
const DEEP_SKIN = '#1a2f43';

/** Where the tail joins the body, along the whale. */
export const JOINT = -1.0;
/** How far the foam reaches along and across the whale, per unit of its ring. */
export const FOAM = { long: 1.15, wide: 0.56 };

/* ------------------------------------------------------------------- shapes */

const [DARK, LIGHT] = [new Color(SKIN.dark), new Color(SKIN.light)];
/** Skin that the light from above catches, the same on body, hump and fin. */
const hide = (x, y, z, nx, ny, nz, out) => out.copy(DARK).lerp(LIGHT, Math.max(0, ny) * 0.8);

/** The body from the nose at x = 1.75 to the stock of the tail. */
function body(d) {
  const seg = d.level ? [d.big[0] + 8, d.big[1] + 2] : d.big;
  const taper = (v, u) => {
    const back = Math.max(0, -u.x);
    const thin = 1 - 0.68 * back ** 1.6;
    v.y *= thin;
    v.z *= thin;
    // A flat, broad upper head and a deep throat below it.
    const head = Math.max(0, u.x);
    if (u.y > 0) v.y *= 1 - 0.42 * head * head;
    else v.y *= 1 + 0.12 * head * (1 - head) * 3;
  };
  const skin = (x, y, z, nx, ny, nz, out) => {
    hide(x, y, z, nx, ny, nz, out);
    // The white throat with its long grooves.
    if (y < -0.1 && x > -0.35) out.set(Math.abs(Math.sin(z * 26)) > 0.35 ? PALE : '#9fb9c0');
  };
  return blob({ c: [0.2, 0, 0], r: [1.55, 0.46, 0.5], seg, shape: taper }, skin);
}

/** Blowholes, knobs, the hump with its fin, eyes and mouth. Its long flippers stay under water in all it does here. */
function details(d) {
  const parts = [];
  // The rounded knobs on head and jaw, which only a humpback has.
  for (const [x, y, z] of [[1.55, 0.14, 0.02], [1.34, 0.22, 0.15], [1.34, 0.22, -0.15], [1.02, 0.29, 0.22], [1.02, 0.29, -0.22], [1.62, -0.06, 0.12], [1.62, -0.06, -0.12]]) {
    parts.push(blob({ c: [x, y, z], r: [0.06, 0.045, 0.055], seg: d.tiny }, SKIN.light));
  }
  // The raised blowholes, two dark slits.
  parts.push(blob({ c: [0.82, 0.37, 0], r: [0.19, 0.06, 0.12], seg: d.small }, SKIN.light));
  for (const z of [-0.04, 0.04]) parts.push(blob({ c: [0.83, 0.428, z], r: [0.065, 0.012, 0.016], seg: d.tiny }, DEEP_SKIN));
  // The hump and the small swept fin on it.
  parts.push(blob({ c: [-0.5, 0.27, 0], r: [0.34, 0.12, 0.13], seg: d.small }, hide));
  const swept = (v, u) => {
    v.x -= Math.max(0, u.y) ** 2 * 0.14;
    v.y *= 1 + 0.3 * Math.max(0, u.y);
  };
  parts.push(blob({ c: [-0.62, 0.42, 0], r: [0.2, 0.19, 0.06], seg: d.small, shape: swept }, SKIN.light));
  for (const [x, y] of [[-0.9, 0.24], [-1.06, 0.18]]) parts.push(blob({ c: [x, y, 0], r: [0.07, 0.045, 0.05], seg: d.tiny }, SKIN.light));
  for (const side of [-1, 1]) {
    parts.push(blob({ c: [0.86, -0.05, side * 0.44], r: [0.055, 0.055, 0.03], seg: d.tiny }, PALE));
    parts.push(blob({ c: [0.875, -0.05, side * 0.463], r: [0.03, 0.035, 0.02], seg: d.tiny }, '#0d1b28'));
    // The line of the mouth.
    const mouth = tube({
      path: [[1.68, -0.02, side * 0.08], [1.4, -0.05, side * 0.3], [1.08, -0.11, side * 0.44], [0.8, -0.16, side * 0.47]],
      steps: d.tube[0], sides: 4, radius: () => 0.016, color: (t, theta, out) => out.set(DEEP_SKIN),
    });
    parts.push(mouth);
  }
  return parts;
}

/** A flat shape from a closed outline in x and z, dark above and pale below. */
function sheet(outline, y, colour, up) {
  const points = outline.map(([x, z]) => new Vector2(x, z));
  const position = [];
  for (const [x, z] of outline) position.push(x, y, z);
  const index = [];
  for (const [i, j, k] of ShapeUtils.triangulateShape(points, [])) {
    const [a, b, c] = [points[i], points[j], points[k]];
    const turns = (b.y - a.y) * (c.x - a.x) - (b.x - a.x) * (c.y - a.y) > 0;
    index.push(i, turns === up ? j : k, turns === up ? k : j);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return paint(geometry, colour);
}

/**
 * The stock of the tail and the flukes, about the joint: broad, pointed at the
 * tips, notched in the middle, with a ragged back edge.
 */
function tail(d) {
  const stock = tube({
    path: [[0.15, 0, 0], [-0.25, 0.01, 0], [-0.65, 0.02, 0], [-0.95, 0.02, 0]],
    steps: d.tube[0], sides: d.tube[1], radius: (t) => 0.19 * (1 - t) + 0.055 * t,
    color: (t, theta, out) => out.set(SKIN.dark),
  });
  const half = [[-0.8, 0], [-0.86, 0.26], [-0.98, 0.52], [-1.2, 0.76], [-1.38, 0.82], [-1.27, 0.6], [-1.33, 0.49],
    [-1.24, 0.38], [-1.3, 0.27], [-1.2, 0.17], [-1.24, 0.07]];
  const outline = [...half, [-1.13, 0], ...half.slice(1).reverse().map(([x, z]) => [x, -z])];
  const under = (x, y, z, nx, ny, nz, out) => {
    const black = Math.abs(z) > 0.62 || x < -1.19 + Math.sin(z * 17) * 0.05;
    out.set(black ? DEEP_SKIN : PALE);
  };
  return [stock, sheet(outline, 0.038, SKIN.dark, true), sheet(outline, 0.005, under, false)];
}

/** A bushy cloud of vapour, thin at the foot and wide on top, its foot at [0, 0, 0]. */
function vapour(d) {
  const puffs = [[0, 0.08, 0, 0.055], [0.02, 0.22, 0, 0.08], [-0.01, 0.38, 0, 0.11], [0.13, 0.55, 0.03, 0.14],
    [-0.13, 0.57, -0.03, 0.14], [0, 0.72, 0, 0.17], [0.23, 0.76, 0, 0.11], [-0.24, 0.78, 0.02, 0.1], [0.05, 0.92, 0.01, 0.11]];
  return puffs.map(([x, y, z, r]) => blob({ c: [x, y, z], r: [r, r * 0.9, r], seg: d.small }, '#f6fdff'));
}

/**
 * What lies on the water round the whale: patches of foam on a ring of radius 1,
 * and its two long, pale flippers, which shimmer through from below. One drawing,
 * stretched by `FOAM` when it is placed.
 */
function foamShape() {
  const position = [];
  const colour = [];
  const index = [];
  /** A strip between two lines of points, seen from above whichever way they run. */
  const strip = (pairs, shade) => {
    const base = position.length / 3;
    const { r, g, b } = new Color(shade);
    for (const [left, right] of pairs) {
      position.push(left[0], 0, left[1], right[0], 0, right[1]);
      colour.push(r, g, b, r, g, b);
    }
    const [[a, b0], [c]] = pairs;
    const up = (c[1] - a[1]) * (b0[0] - a[0]) - (c[0] - a[0]) * (b0[1] - a[1]) > 0;
    for (let i = 0; i < pairs.length - 1; i += 1) {
      const n = base + i * 2;
      if (up) index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
      else index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
    }
  };
  const steps = [0, 1, 2, 3, 4, 5, 6].map((i) => i / 6);
  for (const [from, long] of [[0.1, 1.1], [1.45, 0.6], [2.4, 1], [3.75, 0.55], [4.65, 1.15]]) {
    strip(steps.map((k) => {
      const a = from + long * k;
      const thin = 0.02 + 0.13 * Math.sin(k * Math.PI);
      return [[Math.cos(a), Math.sin(a)], [Math.cos(a) * (1 - thin), Math.sin(a) * (1 - thin)]];
    }), '#e8fbf7');
  }
  // In world units from the middle of the whale: out and back from behind the head.
  for (const side of [-1, 1]) {
    strip(steps.map((k) => {
      const x = 0.5 - 0.85 * k * k;
      const z = 0.5 + 0.75 * k;
      const half = 0.15 * Math.sqrt(Math.max(0, 1 - k)) * (1 + 0.14 * Math.sin(k * 19));
      return [[(x + half) / FOAM.long, (side * z) / FOAM.wide], [(x - half) / FOAM.long, (side * z) / FOAM.wide]];
    }), '#85c9c1');
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colour), 3));
  geometry.setAttribute('tint', new BufferAttribute(new Float32Array(position.length / 3), 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const RECIPES = {
  body: (d) => merge([body(d), ...details(d)]),
  tail: (d) => merge(tail(d)),
  vapour: (d) => merge(vapour(d)),
  foam: () => foamShape(),
};
const made = new Map();

/** One shape of one quality, made once; a level gets copies, which it frees. */
export function shapeOf(name, preset) {
  const key = `${name} ${preset}`;
  let shape = made.get(key);
  if (!shape) made.set(key, shape = RECIPES[name](DETAIL[preset]));
  return shape;
}

/** Making the whale ahead of time, a part in each step. */
export const whaleSteps = (preset) => Object.keys(RECIPES).map((name) => () => shapeOf(name, preset));
