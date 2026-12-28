/**
 * @file One penguin of one hat at one quality, at rest, standing on [0, 0, 0]:
 * what is drawn, and the part of it that gets an ink line. Every vertex follows a
 * joint of skeleton.js; the neck follows body and head together, so that the head
 * turns without a seam.
 */

import { BufferAttribute } from 'three';
import { blob, cyl, merge, soft } from '../engine/geo.js';
import { INK } from '../../shared/colors.js';
import { hatShapes, scarfShapes } from './hats.js';
import { JOINT } from './skeleton.js';
import { body, bodyPatch } from './surface.js';

/** @typedef {import('../../contracts.js').Hat} Hat */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

const COAT = '#34466b';
const BELLY = '#fbfdff';
const ORANGE = '#ff9d2e';
const CHEEK = '#ff9f9a';

/** How finely each quality builds a penguin. */
const FINE = Object.freeze({
  high: {
    sides: 14, keep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], belly: [16, 3], face: [12, 2], cheek: [8, 1],
    eye: [6, 4], shine: [4, 3], beak: 8, flipper: [7, 5], foot: [6, 4], tail: 8,
    scarf: [4, 11], end: [5, 3], dome: [10, 6], disc: [8, 5], pom: [7, 4], tiny: [5, 3], ring: [3, 12], band: [4, 8],
  },
  balanced: {
    sides: 10, keep: [0, 2, 4, 6, 8, 10, 11], belly: [10, 2], face: [8, 2], cheek: null,
    eye: [5, 3], shine: [4, 2], beak: 5, flipper: [6, 4], foot: [5, 3], tail: 4,
    scarf: [3, 8], end: [4, 3], dome: [8, 4], disc: [6, 4], pom: [5, 3], tiny: [4, 2], ring: [3, 8], band: [3, 6],
  },
  saver: {
    sides: 8, keep: [0, 2, 4, 6, 8, 11], belly: [9, 2], face: [8, 1], cheek: null,
    eye: [4, 3], shine: null, beak: 5, flipper: [5, 4], foot: [5, 3], tail: 4,
    scarf: [3, 8], end: [4, 3], dome: [7, 4], disc: [6, 3], pom: [4, 3], tiny: [4, 2], ring: [3, 8], band: [3, 6],
  },
});

/** Triangles of a hat that get the ink line on Battery saver, its first parts first: as many as the body. */
const HAT_LINE = 80;

/** Where the neck starts and ends to turn with the head. */
const NECK_FROM = 0.5;
const NECK_TO = 0.66;

/** Which joints each vertex follows: `pick(y)` gives [joint, other, how much of the other]. */
function follow(geometry, pick) {
  const at = geometry.attributes.position;
  const index = new Uint16Array(at.count * 4);
  const weight = new Float32Array(at.count * 4);
  for (let i = 0; i < at.count; i += 1) {
    const [a, b, k] = pick(at.getY(i));
    index.set([a, b], i * 4);
    weight.set([1 - k, k], i * 4);
  }
  geometry.setAttribute('skinIndex', new BufferAttribute(index, 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(weight, 4));
  return geometry;
}

const on = (joint) => () => [JOINT[joint], JOINT[joint], 0];
const neck = (y) => [JOINT.sway, JOINT.head, Math.max(0, Math.min(1, (y - NECK_FROM) / (NECK_TO - NECK_FROM)))];

/**
 * Adds a part that follows its joints. An outlined part goes into the ink line
 * too. On Battery saver the line goes round the body, the scarf and the larger
 * parts of the hat only: it is drawn there since the engine's `fresh` lines, and
 * 19 penguins keep to their share of a frame without the small parts.
 */
const adder = (solid, line) => (geometry, pick, outlined = false) => {
  follow(geometry, pick);
  solid.push(geometry);
  if (outlined) line.push(geometry.clone());
};

/** A flipper that hangs from its shoulder, narrower towards its tip. */
function flipper(side, seg) {
  const shape = (v, u) => { v.z *= 1 - 0.45 * Math.max(0, -u.y); };
  return blob({ c: [0.244 * side, 0.335, 0], r: [0.046, 0.19, 0.092], seg, shape }, soft(COAT));
}

/** What every penguin of a quality has, whatever its hat: still in loose parts. @param {QualityPreset} preset */
export function penguinBase(preset) {
  const fine = FINE[preset];
  const solid = [];
  const line = [];
  const add = adder(solid, line);

  const small = preset !== 'saver';
  add(body(fine.sides, fine.keep, soft(COAT)), neck, true);
  add(bodyPatch({ y: 0.3, wide: 1.05, high: 0.235 }, fine.belly, soft(BELLY)), neck);
  for (const side of [-1, 1]) {
    // Round the eye and lower outside: seen from above, level patches made a frown.
    add(bodyPatch({ turn: 0.38 * side, y: 0.695, wide: 0.39, high: 0.126, lift: 0.01, slant: 0.17 }, fine.face, BELLY), on('face'));
    add(blob({ c: [0.084 * side, 0.697, 0.207], r: [0.053, 0.065, 0.033], seg: fine.eye }, INK), on('eyes'));
    // the light spot: a ball, and on Battery saver a flat one of four triangles just before the eye
    add(fine.shine ? blob({ c: [0.084 * side + 0.014, 0.713, 0.233], r: [0.02, 0.021, 0.011], seg: fine.shine }, '#ffffff')
      : bodyPatch({ turn: 0.36 * side, y: 0.713, wide: 0.07, high: 0.019, lift: 0.056 }, [4, 1], '#ffffff'), on('eyes'));
    if (fine.cheek) add(bodyPatch({ turn: 0.74 * side, y: 0.642, wide: 0.17, high: 0.025, lift: 0.01 }, fine.cheek, CHEEK), on('face'));

    const foot = side < 0 ? 'footL' : 'footR';
    add(blob({ c: [0.115 * side, 0.032, 0.105], r: [0.085, 0.034, 0.118], seg: fine.foot }, soft(ORANGE)), on(foot), small);
    add(flipper(side, fine.flipper), on(side < 0 ? 'flipL' : 'flipR'), small);
  }
  add(cyl({ c: [0, 0.645, 0.232], r: 0.056, top: 0.01, len: 0.13, axis: 'z', sides: fine.beak }, soft(ORANGE)), on('face'), small);
  add(cyl({ c: [0, 0.612, 0.214], r: 0.04, top: 0.008, len: 0.095, axis: 'z', sides: fine.beak }, soft('#e57b17')), on('beak'));
  add(cyl({ c: [0, 0.14, -0.252], r: 0.008, top: 0.068, len: 0.09, axis: 'z', sides: fine.tail }, soft(COAT)), on('tail'), small);
  return { solid, line };
}

/**
 * @param {Hat} hat @param {QualityPreset} preset
 * @param {ReturnType<typeof penguinBase>} base of the same quality; it stays as it is
 */
export function penguinShape(hat, preset, base) {
  const fine = FINE[preset];
  const solid = base.solid.map((part) => part.clone());
  const line = base.line.map((part) => part.clone());
  const add = adder(solid, line);

  const [scarf, end] = scarfShapes(hat, fine);
  add(scarf, on('sway'), true);
  add(end, on('sway'));
  let room = preset === 'saver' ? HAT_LINE : Infinity;
  for (const part of hatShapes(hat, fine)) {
    const size = part.index.count / 3;
    add(part, on('head'), size <= room);
    if (size <= room) room -= size;
  }

  return { solid: merge(solid), line: merge(line) };
}
