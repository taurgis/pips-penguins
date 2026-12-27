/**
 * @file The sunny floe: light blue water, warm sunlight, soft white ice with a
 * gently waving edge, other floes that drift by and icebergs far off.
 */

import { FAR } from './anchors.js';
import { createPlace, smallFloe } from './kit.js';
import { iceberg } from './icebergs.js';
import { wobble } from './shapes.js';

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
  shine: { under: '#66dbe6', water: '#46b0dc', strength: 0.74 },
};

const BERG = { light: '#ffffff', shade: '#4f97d6', foot: '#2fa9d0', shine: ICE.shine };

/** How high the sea stands below the top of the ice. */
const SEA = -0.35;

/** Icebergs far off, two built in each step: [x, z, size, a table].
 * @type {[number, number, number, boolean?][]} */
const BERGS = [
  [-4.2, FAR.back - 3, 2.4, true], [4.6, FAR.back - 2.4, 2], [-FAR.x - 1.2, -4.6, 2.1], [FAR.x + 1.6, -5.8, 2.6, true],
  [-FAR.x - 3, 2.6, 2.3], [FAR.x + 2.6, 1.2, 1.8, true], [-FAR.x - 1.4, FAR.front + 1, 1.5], [FAR.x + 1.8, FAR.front, 1.7],
];
const bergs = (first) => (_d, rnd) => BERGS.slice(first, first + 2)
  .flatMap(([x, z, size, table]) => iceberg(rnd, size * 1.05, BERG, { table }).map((g) => g.translate(x, SEA, z)));

export default createPlace({
  name: 'floe',
  mist: { lift: 0.3, strength: 0.35, grey: 0.15 },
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
      ? iceberg(rnd, size, BERG, { table: size > 1 })
      : smallFloe(ICE, size, rnd() * 9)),
  },
});
