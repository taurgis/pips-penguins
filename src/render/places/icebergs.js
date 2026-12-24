/**
 * @file The light water round loose ice, where the ice shines below the sea. It
 * lies flat on the sea and nobody can bump into it.
 */

import { BufferAttribute, BufferGeometry, Color } from 'three';

/**
 * @typedef {Object} Shine the light water of a place
 * @property {string} under the colour close to the ice
 * @property {string} water the colour where it goes over into the sea
 * @property {number} strength how much of it shows close to the ice, up to 1
 */

/** How far above the sea it lies: over the sheet, under the ring of a splash. */
export const SHINE_LIFT = 0.012;
/** How far it reaches from a floe. */
const REACH = 0.34;

/**
 * A band of light round a closed outline [x, z, outX, outZ], clockwise from
 * above: from just under the ice to nothing, so that it melts into any sea.
 * @param {readonly (readonly number[])[]} outline @param {Shine} shine
 */
function band(outline, { under, water, strength }, y, reach) {
  const near = new Color(under);
  const far = new Color(water);
  const rows = [[-0.08, near, strength], [reach * 0.3, near, strength * 0.8], [reach * 0.65, far, strength * 0.4], [reach, far, 0]];
  const position = [];
  const tone = [];
  const index = [];
  for (const [out, colour, alpha] of rows) {
    for (const [x, z, nx, nz] of outline) {
      position.push(x + nx * out, y, z + nz * out);
      tone.push(colour.r, colour.g, colour.b, alpha);
    }
  }
  const n = outline.length;
  for (let row = 0; row < rows.length - 1; row += 1) {
    for (let i = 0; i < n; i += 1) {
      const a = row * n + i;
      const b = row * n + ((i + 1) % n);
      index.push(a, b, b + n, a, b + n, a + n);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('tone', new BufferAttribute(new Float32Array(tone), 4));
  geometry.setAttribute('drift', new BufferAttribute(new Float32Array((position.length / 3) * 2), 2));
  geometry.setIndex(index);
  return geometry;
}

/** The ice that shines below the water round a flat floe, `y` high, `reach` far out. */
export const shelf = (outline, shine, y, reach = REACH) => band(outline, shine, y, reach);
