/**
 * @file The sunny floe: light blue water, warm sunlight, soft white ice with a
 * gently waving edge, other floes that drift by and icebergs far off.
 */

import { FAR } from './anchors.js';
import { createPlace, smallFloe } from './kit.js';
import { berg, wobble } from './shapes.js';

/** High enough that Pip, in front of the floe, throws no shadow over the spots. */
export const SUNLIGHT = { from: [-6, 12, 5], sun: '#fff0d6', sky: '#f4fbff', ground: '#6f93c4' };

export const ICE = {
  glow: 1.22,
  top: '#f3faff',
  rim: '#ffffff',
  wall: '#84c4e8',
  foot: '#3f7fab',
  middle: '#97c8ec',
  spot: '#bcdff5',
  spotMiddle: '#73add9',
  line: '#4f9ccc',
  round: { out: 0.45, in: 0.22 },
  edge: (outline, seed) => wobble(outline, seed),
};

const SNOW = { dark: '#9dcbe8', light: '#ffffff' };

/** Icebergs far off, two built in each step: [x, z, size]. */
const BERGS = [
  [-4.2, FAR.back - 3, 2.4], [4.6, FAR.back - 2.4, 2], [-FAR.x - 1.2, -4.6, 2.1], [FAR.x + 1.6, -5.8, 2.6],
  [-FAR.x - 3, 2.6, 2.3], [FAR.x + 2.6, 1.2, 1.8], [-FAR.x - 1.4, FAR.front + 1, 1.5], [FAR.x + 1.8, FAR.front, 1.7],
];
const bergs = (first) => (d, rnd) => BERGS.slice(first, first + 2)
  .map(([x, z, size]) => berg(d, rnd, size, SNOW).map((g) => g.translate(x, -0.4, z)));

export default createPlace({
  name: 'floe',
  sea: { deep: 0x2b98d0, shallow: 0x84d3ec, light: 0xffffff },
  light: SUNLIGHT,
  ice: ICE,
  far: [bergs(0), bergs(2), bergs(4), bergs(6)],
  drift: {
    // [side of the lane, how far along it from -1 to 1, size, an iceberg instead of a flat floe]
    at: [
      ['left', 0.3, 1.1], ['right', -0.3, 1.2], ['right', 0.75, 0.9], ['left', -0.62, 0.8],
      ['back', -0.15, 1.2], ['front', 0.85, 0.8], ['back', -0.78, 0.9, true], ['back', 0.72, 1.1, true],
    ],
    shape: (d, rnd, size, tall) => (tall
      ? berg(d, rnd, size, SNOW).map((g) => g.translate(0, -0.05, 0))
      : smallFloe(ICE, size, rnd() * 9)),
  },
});
