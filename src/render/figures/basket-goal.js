/**
 * @file Where the fish basket has to go: small orange arrows along that edge of the floe, and a plank
 * with a fish on it between them. All are flat on the ice and stick out only a little, so that nobody
 * who dives past them or swims beyond runs into them. They lie between the rows, where those who
 * stand do not hide them.
 */

import { Group, MeshBasicMaterial, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paintAll } from '../engine/geo.js';
import { ROW } from '../../shared/floe.js';
import { INK } from '../../shared/colors.js';
import { createJointed } from './jointed.js';

/** How far they stick out from the edge of the ice: a diver comes no nearer to it than this. */
export const REACH = 0.11;
/** Over the marks of the spots. */
const Y = 0.014;
/** The first and last lie this far in from the back and the front. */
const MARGIN = 0.16;
const ORANGE = '#f2860f';
const WOOD = '#f3d9a8';
/** The colours are multiplied by this when the basket ends up wrong: orange turns bright yellow. */
const GLOW = Object.freeze([1.6, 1.75, 1.3]);

/** A flat shape from outline points [out, along], `lift` above the rest. */
function flat(points, colour, lift = 0, grow = 0) {
  const shape = new Shape();
  const [cx, cy] = points.reduce(([x, y], [px, py]) => [x + px / points.length, y + py / points.length], [0, 0]);
  points.forEach(([px, py], i) => {
    const far = Math.hypot(px - cx, py - cy) || 1;
    const x = px + ((px - cx) / far) * grow;
    const y = py + ((py - cy) / far) * grow;
    if (i) shape.lineTo(x, y);
    else shape.moveTo(x, y);
  });
  const geometry = new ShapeGeometry(shape);
  geometry.deleteAttribute('uv');
  geometry.rotateX(-Math.PI / 2).translate(0, Y + lift, 0);
  return paintAll(geometry, colour);
}

/** With its ink edge under it, which is what reads in grey. */
const edged = (points, colour, lift = 0) => [flat(points, INK, lift, 0.035), flat(points, colour, lift + 0.006)];

const ARROW = [[-0.21, -0.06], [-0.07, -0.06], [-0.07, -0.16], [0.08, 0], [-0.07, 0.16], [-0.07, 0.06], [-0.21, 0.06]];
const PLANK = [[-0.21, -0.3], [0.07, -0.3], [0.08, 0.3], [-0.21, 0.3]];
/** A fish that swims along the plank: body, then a forked tail. */
const FISH = [
  [-0.065, -0.23], [0.01, -0.16], [0.025, -0.05], [-0.015, 0.06], [-0.05, 0.11], [0.03, 0.22], [-0.065, 0.18],
  [-0.16, 0.22], [-0.08, 0.11], [-0.115, 0.06], [-0.155, -0.05], [-0.14, -0.16],
];

function merged(parts) {
  const whole = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return whole;
}

/**
 * Where the plank and the arrows lie along the edge, front to back: between the rows and behind and in
 * front of them. The plank takes the place nearest the middle, towards the front.
 * @param {number} deep half the depth of the floe
 */
export function goalPlaces(deep) {
  const rows = Math.max(1, Math.round((deep * 2) / ROW));
  const between = Array.from({ length: rows - 1 }, (_, i) => (i + 1 - rows / 2) * ROW);
  const all = [-(deep - MARGIN), ...between, deep - MARGIN];
  const plank = all.reduce((best, z) => (Math.abs(z) < Math.abs(best) || (Math.abs(z) === Math.abs(best) && z > best) ? z : best), all[0]);
  return { plank, arrows: all.filter((z) => z !== plank) };
}

/**
 * @param {number} deep half the depth of the floe
 * @returns the object, which points along +x; turn it round for the left edge
 */
export function createGoal(deep) {
  const object = new Group();
  object.name = 'basket goal';
  const material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const at = goalPlaces(deep);
  const plank = merged([...edged(PLANK, WOOD), ...edged(FISH, '#2f7fb8', 0.012)].map((part) => part.translate(0, 0, at.plank)));
  const row = merged(at.arrows.flatMap((z) => edged(ARROW, ORANGE).map((part) => part.translate(0, 0, z))));
  // one drawing: the arrows nudge on a bone of their own
  const drawn = createJointed([plank, row], material, 'basket signs');
  const arrows = drawn.bones[1];
  object.add(drawn.object);
  let lit = false;
  return {
    object,
    arrows,
    /** `glow`: it ends up wrong. `beat` 0 to 1: how far the arrows have nudged outward. */
    set(/** @type {boolean} */ glow, /** @type {number} */ beat = 0) {
      if (glow !== lit) {
        lit = glow;
        material.color.setRGB(...(glow ? GLOW : [1, 1, 1]));
      }
      // bigger and nudging outward, so that it is seen in grey too
      arrows.position.x = glow ? beat * 0.07 : 0;
      arrows.scale.x = glow ? 1.22 : 1;
    },
    dispose() {
      drawn.dispose();
      material.dispose();
    },
  };
}
