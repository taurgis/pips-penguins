/**
 * @file Pip's basket of fish: a woven tub with a handle and three fish across the top.
 * It stands on [0, 0, 0] and stays inside the balls of `render/swim/body.js`.
 * The fish are a mesh of their own, so that they can rattle.
 */

import { Group, Mesh } from 'three';
import { DETAIL, blob, cyl, merge, ring, soft } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { INK } from '../../shared/colors.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

const WICKER = '#d59a4e';
const DARK = '#a86c2b';
const LIGHT = '#efc27e';
const INSIDE = '#6b431c';
const WHITE = '#fdfdff';
const LYING = [Math.PI / 2, 0, 0];

/** How wide the tub is at its foot and at its rim, and how high. */
const FOOT = 0.25;
const RIM = 0.295;
const HIGH = 0.37;
const HANDLE = 0.25;
/** The handle lies back, so that it hides none of the fish. */
const HANDLE_BACK = -1.2;

/** @param {(typeof DETAIL)['high']} d */
function tub(d) {
  const sides = d.sides + 8;
  return [
    cyl({ c: [0, HIGH / 2 + 0.015, 0], r: FOOT, top: RIM, len: HIGH, sides }, soft(WICKER)),
    // the weave: bands, light and dark in turn, that read in grey as well
    ...[0.085, 0.165, 0.245].map((y, i) => ring({
      c: [0, y, 0], radius: FOOT + ((RIM - FOOT) * y) / HIGH + 0.004, tube: 0.024, seg: d.ring, rot: LYING,
    }, soft(i % 2 ? DARK : LIGHT))),
    ring({ c: [0, HIGH + 0.01, 0], radius: RIM, tube: 0.033, seg: d.ring, rot: LYING }, soft(DARK)),
    // dark inside, so that the fish stand out
    cyl({ c: [0, HIGH + 0.018, 0], r: RIM - 0.035, top: RIM - 0.035, len: 0.006, sides }, INSIDE),
    ring({ c: [0, 0, 0], radius: HANDLE, tube: 0.027, seg: d.tube, arc: Math.PI }, soft(DARK))
      .rotateX(HANDLE_BACK).translate(0, HIGH, 0),
  ];
}

/** A fish on the heap, seen from above, its head towards `turn` (about the upright axis). */
function fishAt(d, [x, y, z], turn, colour) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const at = (along, up, across) => [x + along * cos + across * sin, y + up, z - along * sin + across * cos];
  return [
    blob({ c: at(0.025, 0, 0), r: [0.135, 0.05, 0.072], seg: d.small, rot: [0, turn, 0] }, soft(colour)),
    // the tail: two points apart
    ...[-1, 1].map((side) => blob({
      c: at(-0.135, 0, side * 0.038), r: [0.064, 0.022, 0.028], seg: d.tiny, rot: [0, turn + side * 0.6, 0],
    }, soft(colour))),
    blob({ c: at(0.095, 0.038, 0.022), r: [0.033, 0.018, 0.033], seg: d.tiny }, WHITE),
    blob({ c: at(0.1, 0.053, 0.022), r: [0.018, 0.01, 0.018], seg: d.tiny }, INK),
  ];
}

/** @param {(typeof DETAIL)['high']} d */
function fish(d) {
  return [
    ...fishAt(d, [-0.01, 0.425, -0.085], 0.25, '#6cc47c'),
    ...fishAt(d, [0.015, 0.45, 0.095], Math.PI + 0.3, '#ff8f6b'),
    ...fishAt(d, [-0.005, 0.49, 0.005], -0.45, '#4aa8e0'),
  ];
}

/** One drawing with its ink line, two calls; one call where the engine hides the ink. */
function outlined(parts, name) {
  const geometry = merge(parts);
  const mesh = new Mesh(geometry, plainMaterial);
  mesh.name = name;
  mesh.castShadow = true;
  const line = new Mesh(geometry, actorInk);
  line.name = `${name} ink`;
  line.userData.ink = true;
  mesh.add(line);
  return mesh;
}

/** @param {QualityPreset} preset */
export function createBasket(preset) {
  const d = DETAIL[preset];
  const object = new Group();
  object.name = 'fish basket';
  const body = outlined(tub(d), 'basket');
  const load = outlined(fish(d), 'basket fish');
  object.add(body, load);
  return {
    object,
    fish: load,
    dispose() {
      body.geometry.dispose();
      load.geometry.dispose();
    },
  };
}
