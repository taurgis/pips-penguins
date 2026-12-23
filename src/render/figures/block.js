/**
 * @file An ice block on one spot: a clear blue block with a smaller one on top, with the glints and
 * bubbles that make it look like ice through which light goes. It stays inside the balls that the
 * swimmers keep clear of (`render/swim/body.js`, `BLOCK`). And its sparkle and the bubble that comes
 * up when a finger tries it.
 */

import { CircleGeometry, PlaneGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, merge, paint, paintAll } from '../engine/geo.js';

/** The frosty foot of it, then its own blues from the foot to the light on top. */
export const BLOCK_COLOURS = Object.freeze({ foot: '#8fb4cf', deep: '#2f79b4', body: '#5aa8d8', top: '#93d0f2', glint: '#f4fcff' });

/** The big block and the small one: width, height, depth, middle and turn. */
const BIG = { size: [0.6, 0.48, 0.56], c: [0, 0.25, 0], radius: 0.07 };
const SMALL = { size: [0.34, 0.27, 0.33], c: [-0.07, 0.6, -0.05], radius: 0.05, turn: 0.4 };

/** A flat streak of light on the front of the big one: x, y, length, width. */
const STREAKS = [[-0.13, 0.33, 0.21, 0.045], [-0.04, 0.22, 0.13, 0.028]];
/** Bubbles caught in the front: x, y, radius. */
const CAUGHT = [[0.14, 0.17, 0.026], [0.18, 0.27, 0.016], [0.08, 0.1, 0.014]];
const FRONT = BIG.c[2] + BIG.size[2] / 2 + 0.003;

const shade = (/** @type {string} */ dark, /** @type {string} */ light) => ({ dark, light, gradient: 0.75 });

function streak([x, y, long, wide]) {
  const flat = new PlaneGeometry(long, wide);
  flat.deleteAttribute('uv');
  return paint(flat.rotateZ(0.85).translate(x, y, FRONT), BLOCK_COLOURS.glint);
}

function caught([x, y, r]) {
  const flat = new CircleGeometry(r, 10);
  flat.deleteAttribute('uv');
  return paint(flat.translate(x, y, FRONT), BLOCK_COLOURS.top);
}

/** A light on the top of the big one, along its front and left edge. */
function lid() {
  const flat = new PlaneGeometry(0.4, 0.035);
  flat.deleteAttribute('uv');
  const top = BIG.c[1] + BIG.size[1] / 2 + 0.003;
  return paint(flat.rotateX(-Math.PI / 2).translate(0, top, BIG.size[2] / 2 - 0.085), BLOCK_COLOURS.glint);
}

/** And a short one on the front of the small one. */
function smallGlint() {
  const flat = new PlaneGeometry(0.11, 0.03);
  flat.deleteAttribute('uv');
  flat.rotateZ(0.85).translate(-0.07, 0.02, SMALL.size[2] / 2 + 0.003).rotateY(SMALL.turn);
  return paint(flat.translate(SMALL.c[0], SMALL.c[1], SMALL.c[2]), BLOCK_COLOURS.glint);
}

function frost(/** @type {number} */ sides) {
  const flat = new CircleGeometry(1, sides);
  flat.deleteAttribute('uv');
  return paint(flat.rotateX(-Math.PI / 2).scale(0.45, 1, 0.45).translate(0, 0.012, 0.03), BLOCK_COLOURS.foot);
}

const cubes = (/** @type {any} */ d) => [
  () => box({ c: BIG.c, size: BIG.size, radius: BIG.radius, detail: d }, shade(BLOCK_COLOURS.deep, BLOCK_COLOURS.body)),
  () => box({ c: SMALL.c, size: SMALL.size, radius: SMALL.radius, rot: [0, SMALL.turn, 0], detail: d }, shade(BLOCK_COLOURS.body, BLOCK_COLOURS.top)),
];

/**
 * The work of the block around [0, 0], in small steps that fill `out`: `block`, and `ink`, what gets
 * an ink line.
 * @param {any} d detail @param {{ block?: any, ink?: any }} out @returns {(() => void)[]}
 */
export function blockSteps(d, out) {
  /** @type {any[]} */
  const solid = [];
  return [
    ...cubes(d).map((part) => () => { solid.push(merge([part()])); }),
    () => {
      const marks = merge([frost(d.sides + 4), ...STREAKS.map(streak), ...CAUGHT.map(caught), lid(), smallGlint()]);
      out.block = mergeGeometries([...solid.map((part) => part.clone()), marks], false);
      marks.dispose();
    },
    () => {
      out.ink = mergeGeometries(solid, false);
      for (const part of solid) part.dispose();
    },
  ];
}

/** The same at once. @param {any} d detail */
export function blockShapes(d) {
  const out = /** @type {{ block: any, ink: any }} */ ({});
  for (const step of blockSteps(d, out)) step();
  return out;
}

/** A four-pointed sparkle that faces the camera, one long arm up. */
export function sparkleShape() {
  const points = 8;
  const flat = new CircleGeometry(1, points);
  flat.deleteAttribute('uv');
  const at = flat.attributes.position;
  for (let i = 1; i < at.count; i += 1) {
    const k = (i - 1) % 2 ? 0.2 : 1;
    at.setXY(i, at.getX(i) * k, at.getY(i) * k);
  }
  return paintAll(flat, '#ffffff');
}

export function bubbleShape() {
  return paintAll(new SphereGeometry(1, 8, 6), '#d9f3ff');
}
