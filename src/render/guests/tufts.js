/**
 * @file Feathers and stripes that lie on the head or the breast of a penguin of
 * the colony, as tapered strands through points of its skin. A point is
 * `[phi, y, lift]`: radians round from the front, height and how far above the
 * skin, both as parts of its height.
 */

import { Color } from 'three';
import { tube } from '../engine/geo.js';

/** @typedef {import('./bird.js').Surface} Surface */

/** Sides round a strand, and pieces along it, for each quality (from `detail.sides`). */
const CUT = { 12: [6, 9], 8: [4, 7], 6: [3, 4] };

/** The points of the skin that `points` name, on the side `side` of the head (-1 or 1). */
export function onSkin(surface, points, side = 1) {
  return points.map(([phi, y, lift = 0.008]) => surface.at(phi * side, y * surface.tall, lift * surface.tall).p);
}

/**
 * A strand along `path` (in world units). `thick` is its radius at the root, as a
 * part of the height; `end` what is left of it at the tip.
 * @param {any} detail @param {number[][]} path @param {number} thick @param {string} colour
 * @param {{ end?: number, root?: number, steps?: number }} [shape]
 */
export function strand(detail, path, thick, colour, { end = 0.2, root = 1, steps } = {}) {
  const [sides, pieces] = CUT[detail.sides];
  const paint = new Color(colour);
  return tube({
    path, sides, steps: steps ?? pieces,
    radius: (t) => thick * (t < 0.2 ? root + (1 - root) * (t / 0.2) : 1 - (1 - end) * ((t - 0.2) / 0.8)),
    color: (t, theta, out) => out.copy(paint),
  });
}

/** Both sides of one strand on the skin. */
export function pair(surface, detail, points, thick, colour, shape) {
  return [-1, 1].map((side) => strand(detail, onSkin(surface, points, side), thick * surface.tall, colour, shape));
}
