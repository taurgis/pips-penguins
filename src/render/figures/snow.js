/**
 * @file Fresh snow on one spot: a soft lumpy heap with the print of a penguin in it, round on the
 * smooth ice, so that it looks as if whoever comes to it will stay. The heap is lower than a belly,
 * so that it covers the feet of whoever stands in it, and a blue rim round it keeps it apart from the
 * white ice, also without colour. And the flakes that fly when somebody lands in it.
 */

import { CircleGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { blob, merge, paint, paintAll } from '../engine/geo.js';

/** The ice of a place turns its colours up (`places/kit.js`), so snow does too. */
const GLOW = 1.3;
/** The shade round the heap, its shadowed lumps and the print: lighter on top, as snow is. */
export const SNOW_COLOURS = Object.freeze({ rim: '#7eabd6', shade: '#b4d2ee', top: '#ffffff', print: '#5a89b4' });

/** The lumps round the heap: x, z, radius, height as a share of it. Low at the back, a little higher
 *  in front, where they hide the feet of whoever stands in it. */
const LUMPS = [
  [-0.22, 0.17, 0.17, 0.75], [0.01, 0.27, 0.19, 0.8], [0.23, 0.14, 0.16, 0.8],
  [0.25, -0.1, 0.15, 0.7], [0.07, -0.25, 0.17, 0.65], [-0.17, -0.21, 0.15, 0.7], [-0.27, -0.02, 0.14, 0.7],
];
const DOME = { rx: 0.36, ry: 0.11, rz: 0.39 };
/** How high the dome is over [x, z]. */
const domeAt = (/** @type {number} */ x, /** @type {number} */ z) => DOME.ry * Math.sqrt(Math.max(0, 1 - (x / DOME.rx) ** 2 - (z / DOME.rz) ** 2));
/** Where the prints are: x, z and the way the toes point. */
const PRINTS = [[0.09, 0.12, 0.35], [-0.08, -0.05, -0.25]];
/** One foot of a penguin: the heel and three toes, as x, z from its middle, across, long, turned. */
const FOOT = [[0, 0.035, 0.038, 0.045, 0], [-0.042, -0.035, 0.018, 0.058, 0.45], [0, -0.05, 0.018, 0.064, 0], [0.042, -0.035, 0.018, 0.058, -0.45]];

function glow(geometry) {
  const colours = geometry.attributes.color.array;
  for (let i = 0; i < colours.length; i += 1) colours[i] *= GLOW;
  return geometry;
}

/** A round with a scalloped edge, flat on the ice. */
function rim(sides) {
  const geometry = new CircleGeometry(1, sides);
  geometry.deleteAttribute('uv');
  const at = geometry.attributes.position;
  for (let i = 1; i < at.count; i += 1) {
    const [x, y] = [at.getX(i), at.getY(i)];
    const wave = 1 + 0.1 * Math.abs(Math.sin(Math.atan2(y, x) * 4));
    at.setXY(i, x * wave, y * wave);
  }
  geometry.rotateX(-Math.PI / 2).scale(0.45, 1, 0.5).translate(0, 0.014, 0);
  return paint(geometry, SNOW_COLOURS.rim);
}

function print([px, pz, way]) {
  const [c, s] = [Math.cos(way), Math.sin(way)];
  return FOOT.map(([x, z, across, long, turned]) => {
    const mark = new CircleGeometry(1, 8).scale(across, long, 1).rotateZ(turned).rotateX(-Math.PI / 2).translate(x, 0, z);
    mark.deleteAttribute('uv');
    mark.rotateY(way);
    // laid on the dome, a little above it
    const lifted = domeAt(px + x * c + z * s, pz - x * s + z * c);
    return paint(mark.translate(px, lifted + 0.006, pz), SNOW_COLOURS.print);
  });
}

const heap = (/** @type {any} */ d) => [
  () => blob({ c: [0, 0, 0], r: [DOME.rx, DOME.ry, DOME.rz], seg: d.mid }, { dark: SNOW_COLOURS.shade, light: SNOW_COLOURS.top, gradient: 0.8 }),
  ...LUMPS.map(([x, z, r, high]) => () => blob({ c: [x, 0.012, z], r: [r, r * high, r], seg: d.big }, { dark: SNOW_COLOURS.shade, light: SNOW_COLOURS.top, gradient: 0.7 })),
];

/**
 * The work of the heap with its rim and prints, around [0, 0], in small steps that fill `out`:
 * `heap`, and `ink`, what gets an ink line.
 * @param {any} d detail @param {{ heap?: any, ink?: any }} out @returns {(() => void)[]}
 */
export function snowSteps(d, out) {
  /** Each part with the way its ink grows, which takes the longest to work out. @type {any[]} */
  const lumps = [];
  return [
    ...heap(d).map((part) => () => { lumps.push(merge([part()])); }),
    () => {
      const flat = merge([rim(d.sides * 3), ...PRINTS.flatMap(print)]);
      out.heap = mergeGeometries([flat, ...lumps.map((part) => glow(part.clone()))], false);
      flat.dispose();
    },
    () => {
      out.ink = mergeGeometries(lumps, false);
      for (const part of lumps) part.dispose();
    },
  ];
}

/** The same at once. @param {any} d detail */
export function snowShapes(d) {
  const out = /** @type {{ heap: any, ink: any }} */ ({});
  for (const step of snowSteps(d, out)) step();
  return out;
}

/** One flake of the puff. */
export function flakeShape() {
  return paintAll(new SphereGeometry(1, 5, 3), '#ffffff');
}
