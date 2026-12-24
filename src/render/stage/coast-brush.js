/**
 * @file What the land of the start screen is painted with: a list of flat
 * triangles with a colour at each corner, and how far each of them bobs.
 */

import { BufferAttribute, BufferGeometry, Color } from 'three';

/** Numbers that are the same on every visit, from 0 up to 1. */
export const wave = (n, seed) => {
  const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const mixed = (colour, k, towards) => new Color(colour).lerp(new Color(towards), k);

export function createBrush() {
  const position = [];
  const colours = [];
  const bobbing = [];
  const brush = {
    /** How what is painted next moves: [its own time, how far up and down]. */
    bob: [0, 0],
    tri(a, b, c, ca, cb = ca, cc = ca) {
      position.push(...a, ...b, ...c);
      for (const { r, g, b: blue } of [ca, cb, cc]) {
        colours.push(r, g, blue);
        bobbing.push(...brush.bob);
      }
    },
    /** Corners in order round it. */
    quad(a, b, c, d, ca, cb = ca, cc = ca, cd = ca) {
      brush.tri(a, b, c, ca, cb, cc);
      brush.tri(a, c, d, ca, cc, cd);
    },
    geometry() {
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
      geometry.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
      geometry.setAttribute('bob', new BufferAttribute(new Float32Array(bobbing), 2));
      // Nearest first, so that what is hidden behind it is not painted at all.
      // At one depth the order stays: what was painted later lies on top.
      const near = (t) => Math.max(position[t * 9 + 2], position[t * 9 + 5], position[t * 9 + 8]);
      geometry.setIndex([...Array(position.length / 9).keys()]
        .sort((a, b) => near(b) - near(a))
        .flatMap((t) => [t * 3, t * 3 + 1, t * 3 + 2]));
      return geometry;
    },
  };
  return brush;
}
