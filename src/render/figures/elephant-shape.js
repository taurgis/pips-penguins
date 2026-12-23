/**
 * @file The sea elephant at rest, lying on [0, 0, 0] and facing +z: a young bull
 * of the southern kind. The body from the tail to the muzzle is one skin laid
 * round a spine, so that it humps and bends without a seam. Eyes, lids, the
 * short trunk, the jaw and the flippers are parts of their own, and every vertex
 * follows a bone of `ELEPHANT_BONES`. The whole stays inside the balls of
 * `render/swim/body.js`, which a test holds it to.
 */

import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { blob, merge, paint, soft, tube, DETAIL } from '../engine/geo.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** @type {readonly (readonly [string, string|null, number[]])[]} name, parent, pivot */
export const ELEPHANT_BONES = Object.freeze([
  ['root', null, [0, 0, 0]],
  ['mid', 'root', [0, 0.2, -0.06]],
  ['hips', 'mid', [0, 0.17, -0.1]],
  ['tail', 'hips', [0, 0.09, -0.27]],
  ['chest', 'mid', [0, 0.2, -0.02]],
  ['neck', 'chest', [0, 0.32, 0.09]],
  ['head', 'neck', [0, 0.46, 0.16]],
  ['eyes', 'head', [0, 0.568, 0.3]],
  ['lids', 'head', [0, 0.568, 0.3]],
  ['nose', 'head', [0, 0.545, 0.34]],
  ['jaw', 'head', [0, 0.44, 0.22]],
  ['flipL', 'chest', [-0.16, 0.14, 0.14]],
  ['flipR', 'chest', [0.16, 0.14, 0.14]],
  ['hindL', 'tail', [-0.03, 0.05, -0.34]],
  ['hindR', 'tail', [0.03, 0.05, -0.34]],
]);
const BONE = Object.fromEntries(ELEPHANT_BONES.map(([name], i) => [name, i]));

const COAT = '#837268';
const BACK = '#6d5e57';
const BELLY = '#c3b1a1';
const MUZZLE = '#a89386';
const TRUNK = '#7d675e';
const FIN = '#6f5f58';
const CLAW = '#3c322f';
const EYE = '#1d1418';
const MOUTH = '#a9465a';
const WHITE = '#fffaf0';
const BLUSH = '#d9928a';

/**
 * The body as slices, from the tail to the muzzle: [y, z, half width, half
 * height, pitch]. The pitch turns a slice back, so that the neck rises without
 * the slices crossing each other.
 */
const SPINE = [
  [0.065, -0.37, 0.045, 0.038, 0],
  [0.116, -0.3, 0.134, 0.104, 0.15],
  [0.19, -0.2, 0.248, 0.181, 0.2],
  [0.246, -0.08, 0.318, 0.24, 0.1],
  [0.278, 0.04, 0.3, 0.262, 0.35],
  [0.373, 0.105, 0.26, 0.221, 0.68],
  [0.455, 0.152, 0.192, 0.176, 0.62],
  [0.515, 0.19, 0.19, 0.17, 0.25],
  [0.515, 0.28, 0.145, 0.128, 0.18],
  [0.498, 0.345, 0.085, 0.07, 0.05],
];

/** Where along the spine (in steps of its points) each bone is all of the way. */
/** @type {[number, string][]} */
const ALONG = [[0.3, 'tail'], [1.7, 'hips'], [2.9, 'mid'], [4.1, 'chest'], [5.4, 'neck'], [7, 'head']];

const FINE = Object.freeze({
  high: { rings: 24, sides: 18, claws: 5, whiskers: 4 },
  balanced: { rings: 16, sides: 12, claws: 3, whiskers: 2 },
  saver: { rings: 12, sides: 9, claws: 0, whiskers: 0 },
});

const smooth = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };

/** Which two bones the spine follows at `u`, and how much of the second. */
function along(u) {
  const i = ALONG.findIndex(([at]) => at >= u);
  if (i === 0) return [BONE.tail, BONE.tail, 0];
  if (i < 0) return [BONE.head, BONE.head, 0];
  const [[a, one], [b, two]] = [ALONG[i - 1], ALONG[i]];
  return [BONE[one], BONE[two], smooth((u - a) / (b - a))];
}

/** Every vertex of `geometry` follows the bones that `pick(vertex)` names. */
function follow(geometry, pick) {
  const at = geometry.attributes.position;
  const index = new Uint16Array(at.count * 4);
  const weight = new Float32Array(at.count * 4);
  for (let i = 0; i < at.count; i += 1) {
    const [a, b, k] = pick(i);
    index.set([a, b], i * 4);
    weight.set([1 - k, k], i * 4);
  }
  geometry.setAttribute('skinIndex', new BufferAttribute(index, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(weight, 4));
  return geometry;
}

const on = (bone, geometry) => follow(geometry, () => [BONE[bone], BONE[bone], 0]);

/** The coat: dark on the back, pale under the belly and the throat, a little freckled. */
const coat = (x, y, z, ny, out, colors, u) => {
  const freckle = Math.sin(x * 37 + z * 23) * Math.sin(y * 41 - z * 31) * Math.sin(x * 19 - y * 29);
  out.copy(colors.coat);
  out.lerp(colors.back, smooth((ny - 0.45) / 0.5));
  out.lerp(colors.belly, Math.max(smooth((0.1 - ny) / 0.75), smooth((0.13 - y) / 0.09)));
  out.lerp(colors.muzzle, smooth((z - 0.24) / 0.07) * smooth((0.66 - y) / 0.06));
  out.lerp(colors.back, Math.max(0, freckle - 0.25) * 0.9);
  // two folds in the thick skin of the neck
  out.lerp(colors.back, 0.55 * Math.max(0, 1 - Math.abs(u - 4.75) * 6, 1 - Math.abs(u - 5.55) * 6));
  // soft light from above
  out.multiplyScalar(0.9 + 0.14 * (ny * 0.5 + 0.5));
};

/** The one skin from the tail to the muzzle. */
function trunkSkin({ rings, sides }) {
  const curve = (n) => new CatmullRomCurve3(SPINE.map((slice, i) => new Vector3(slice[n[0]], slice[n[1]], i)), false, 'catmullrom', 0.5);
  const [place, size, turned] = [curve([0, 1]), curve([2, 3]), curve([4, 4])];
  const position = [];
  const us = [];
  for (let r = 0; r <= rings; r += 1) {
    const t = r / rings;
    const u = t * (SPINE.length - 1);
    const { x: cy, y: cz } = place.getPoint(t);
    const { x: wide, y: high } = size.getPoint(t);
    const pitch = turned.getPoint(t).x;
    for (let s = 0; s < sides; s += 1) {
      const a = (s / sides) * Math.PI * 2;
      const up = Math.cos(a) * high;
      // it lies on the ice: what would go under it spreads out flat
      position.push(Math.sin(a) * wide, Math.max(0.012, cy + up * Math.cos(pitch)), cz - up * Math.sin(pitch));
      us.push(u);
    }
  }
  const index = [];
  const at = (r, s) => r * sides + (s % sides);
  for (let r = 0; r < rings; r += 1) {
    for (let s = 0; s < sides; s += 1) index.push(at(r, s), at(r + 1, s + 1), at(r, s + 1), at(r, s), at(r + 1, s), at(r + 1, s + 1));
  }
  // both ends are closed with a point
  for (const [r, n, ahead] of [[0, 0, -0.02], [rings, SPINE.length - 1, 0.025]]) {
    const centre = position.length / 3;
    position.push(0, SPINE[n][0], SPINE[n][1] + ahead);
    us.push(n);
    for (let s = 0; s < sides; s += 1) index.push(...(r ? [at(r, s + 1), at(r, s), centre] : [at(r, s), at(r, s + 1), centre]));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const colors = Object.fromEntries(Object.entries({ coat: COAT, back: BACK, belly: BELLY, muzzle: MUZZLE }).map(([k, v]) => [k, soft(v).light]));
  let seen = 0;
  paint(geometry, (x, y, z, nx, ny, nz, out) => coat(x, y, z, ny, out, colors, us[seen++]));
  return follow(geometry, (i) => along(us[i]));
}

/** A fore flipper: the short arm, the broad paddle and its five claws. */
function flipper(side, detail, fine) {
  const name = side < 0 ? 'flipL' : 'flipR';
  const yaw = 0.1 * side;
  const paddle = blob({ c: [0.23 * side, 0.044, 0.17], r: [0.12, 0.022, 0.068], seg: detail.mid, rot: [0, yaw, -0.22 * side] }, soft(FIN));
  const arm = blob({ c: [0.2 * side, 0.095, 0.15], r: [0.09, 0.055, 0.065], seg: detail.small, rot: [0, yaw, -0.6 * side] }, soft(COAT));
  const claws = Array.from({ length: fine.claws }, (_, i) => {
    const t = i / Math.max(1, fine.claws - 1);
    return on(name, blob({ c: [(0.33 - t * 0.012) * side, 0.04, 0.128 + t * 0.084], r: [0.012, 0.009, 0.012], seg: detail.tiny }, '#6a5348'));
  });
  return { shapes: [on(name, paddle), on(name, arm)], details: claws };
}

/** A hind flipper: a fan with webbed toes, trailing flat on the ice. */
function hind(side, detail) {
  const name = side < 0 ? 'hindL' : 'hindR';
  const fan = blob({
    c: [0.068 * side, 0.032, -0.39], r: [0.062, 0.022, 0.088], seg: detail.mid, rot: [0, -0.55 * side, 0],
    shape: (v, u) => {
      // narrow where it grows out, broad and scalloped at the end
      v.x *= 0.55 + 0.55 * Math.max(0, -u.z);
      if (u.z < -0.6) v.z *= 1 - 0.16 * Math.abs(Math.sin(u.x * 7));
    },
  }, {
    ...soft(FIN),
    masks: [{ color: CLAW, w: (x, y, z) => (z < -0.4 && Math.abs(Math.sin((x - 0.068 * side) * 120 + z * 40 * side)) > 0.93 ? 0.6 : 0) }],
  });
  return { shapes: [on(name, fan)], details: [] };
}

/** Eyes, lids, trunk, mouth and whiskers. */
function face(detail, fine) {
  const shapes = [];
  const details = [];
  for (const side of [-1, 1]) {
    details.push(
      // a paler ring, the big dark eye and its two lights
      on('head', blob({ c: [0.097 * side, 0.57, 0.292], r: [0.062, 0.066, 0.03], seg: detail.small, rot: [0, 0.45 * side, 0] }, BELLY)),
      on('eyes', blob({ c: [0.099 * side, 0.57, 0.308], r: [0.046, 0.051, 0.033], seg: detail.mid, rot: [0, 0.45 * side, 0] }, EYE)),
      on('eyes', blob({ c: [0.099 * side + 0.02, 0.588, 0.339], r: [0.014, 0.015, 0.008], seg: detail.tiny }, WHITE)),
      // the line of a closed eye; open eyes hide it
      on('lids', tube({
        path: [[0.06 * side, 0.577, 0.336], [0.102 * side, 0.56, 0.345], [0.142 * side, 0.577, 0.315]],
        steps: detail.tube[0] - 1, sides: 4, radius: () => 0.008, color: (t, a, out) => out.set(EYE),
      })),
      on('head', blob({ c: [0.14 * side, 0.497, 0.275], r: [0.032, 0.022, 0.018], seg: detail.small, rot: [0, 0.6 * side, 0] }, BLUSH)),
      // the pad that the whiskers grow from
      on('head', blob({ c: [0.045 * side, 0.473, 0.355], r: [0.058, 0.044, 0.05], seg: detail.small }, soft(MUZZLE))),
    );
    for (let i = 0; i < fine.whiskers; i += 1) {
      const y = 0.485 - i * 0.012;
      const x = (0.068 + i * 0.012) * side;
      details.push(on('head', tube({
        path: [[x, y, 0.385 - i * 0.014], [x + 0.052 * side, y - 0.008 - i * 0.006, 0.405 - i * 0.022], [x + 0.085 * side, y - 0.036 - i * 0.01, 0.395 - i * 0.03]],
        steps: 3, sides: 3, radius: (t) => 0.0048 * (1 - t * 0.7), color: (t, a, out) => out.set(WHITE),
      })));
    }
    // two short whiskers over each eye, as seals have
    if (fine.whiskers > 2) {
      for (const dx of [0.075, 0.105]) {
        details.push(on('head', tube({
          path: [[dx * side, 0.642, 0.27], [(dx + 0.012) * side, 0.668, 0.295]],
          steps: 2, sides: 3, radius: () => 0.004, color: (t, a, out) => out.set(CLAW),
        })));
      }
    }
    details.push(
      on('head', blob({ c: [0.033 * side, 0.43, 0.352], r: [0.011, 0.022, 0.011], seg: detail.tiny }, WHITE)),
      on('jaw', blob({ c: [0.028 * side, 0.428, 0.338], r: [0.01, 0.018, 0.01], seg: detail.tiny }, WHITE)),
    );
  }

  // the trunk of a young bull: short, hanging over the mouth, with two folds
  const nose = tube({
    path: [[0, 0.548, 0.305], [0, 0.566, 0.385], [0, 0.522, 0.432], [0, 0.462, 0.432]],
    steps: detail.tube[0] + 2, sides: detail.sides,
    radius: (t) => (0.074 - 0.022 * t) * (1 + 0.13 * Math.max(0, Math.sin(t * Math.PI * 5 - 0.6))),
    color: (t, a, out) => out.set(TRUNK),
  });
  shapes.push(on('nose', nose));
  details.push(on('nose', blob({ c: [0, 0.456, 0.43], r: [0.053, 0.038, 0.045], seg: detail.mid }, soft(TRUNK))));
  for (const side of [-1, 1]) details.push(on('nose', blob({ c: [0.022 * side, 0.441, 0.466], r: [0.012, 0.009, 0.009], seg: detail.tiny }, EYE)));

  // the mouth: its roof on the head, its floor on the jaw, hidden while it is shut
  details.push(on('head', blob({ c: [0, 0.442, 0.285], r: [0.06, 0.017, 0.072], seg: detail.small }, MOUTH)));
  shapes.push(on('jaw', blob({ c: [0, 0.407, 0.282], r: [0.078, 0.032, 0.086], seg: detail.mid }, soft(MUZZLE))));
  details.push(on('jaw', blob({ c: [0, 0.429, 0.29], r: [0.056, 0.014, 0.068], seg: detail.small }, MOUTH)));
  return { shapes, details };
}

/** @type {Map<string, { solid: BufferGeometry, line: BufferGeometry }>} */
const made = new Map();

/** The shapes of a quality, made once. `line` is what gets the ink line. @param {QualityPreset} preset */
export function elephantShape(preset) {
  let shape = made.get(preset);
  if (shape) return shape;
  const detail = DETAIL[preset];
  const fine = FINE[preset];
  const parts = [flipper(-1, detail, fine), flipper(1, detail, fine), hind(-1, detail), hind(1, detail), face(detail, fine)];
  const skin = trunkSkin(fine);
  const shapes = [skin, ...parts.flatMap((p) => p.shapes)];
  const line = merge(shapes.map((g) => g.clone()));
  shape = { solid: merge([...shapes, ...parts.flatMap((p) => p.details)]), line };
  made.set(preset, shape);
  return shape;
}
