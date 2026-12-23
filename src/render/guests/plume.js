/** @file The feathers of the crested penguins: thin, pointed and curved. */

import { tube } from '../engine/geo.js';

/** One feather along `path`, from `thick` at its root to a point. */
export function plume(detail, path, thick, colour) {
  return tube({
    path, steps: detail.tube[0] > 6 ? 5 : 3, sides: 4,
    radius: (t) => thick * (1 - t * 0.8), color: (t, theta, out) => out.set(colour),
  });
}
