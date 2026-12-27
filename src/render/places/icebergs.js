/**
 * @file Loose ice: icebergs, and the light water round them and round the small
 * floes, where the ice shines below the sea.
 *
 * That light water lies flat on the sea and nobody can bump into it. It is
 * marked (`userData.shine`), so that the kit keeps it apart from what stands
 * above the water and draws it by itself, as the mesh named `glow`.
 */

import {
  BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sway } from '../water/clock.js';
import { geometryOf } from './shapes.js';
import { withMist } from '../engine/materials.js';

/**
 * @typedef {Object} Shine the light water of a place
 * @property {string} under the colour close to the ice
 * @property {string} water the colour where it goes over into the sea
 * @property {number} strength how much of it shows close to the ice, up to 1
 */

/** How far above the sea it lies: over the sheet, under the ring of a splash. */
export const SHINE_LIFT = 0.012;
/** How far it reaches from a berg and from a floe. */
const REACH = { berg: 0.44, floe: 0.34 };

export const glowMaterial = new ShaderMaterial({
  uniforms: { uSway: sway },
  // It drifts as the floes it belongs to do (kit.js, moving.js), but does not bob.
  vertexShader: /* glsl */`
	attribute vec4 tone;
	attribute vec2 drift;
	uniform float uSway;
	varying vec4 vTone;
	void main() {
		vec3 at = position;
		at.x += drift.y * sin( uSway * 0.23 + drift.x );
		at.z += drift.y * 0.5 * sin( uSway * 0.17 + drift.x * 1.7 );
		vTone = tone;
		gl_Position = projectionMatrix * modelViewMatrix * vec4( at, 1.0 );
	}
`,
  fragmentShader: /* glsl */`
	varying vec4 vTone;
	void main() {
		gl_FragColor = vTone;
		#include <colorspace_fragment>
	}
`,
  transparent: true,
  depthWrite: false,
  toneMapped: false,
});
withMist(glowMaterial);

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
  geometry.userData.shine = true;
  return geometry;
}

/** The ice that shines below the water round a flat floe, `y` high, `reach` far out. */
export const shelf = (outline, shine, y, reach = REACH.floe) => band(outline, shine, y, reach);

/** Splits what a shape is made of into what stands above the water and its light water. */
export function apart(parts) {
  return [parts.filter((part) => !part.userData.shine), parts.filter((part) => part.userData.shine)];
}

/** All light water as one drawing, or null when there is none. */
export function createGlow(parts) {
  if (!parts.length) return null;
  for (const part of parts) {
    for (const name of Object.keys(part.attributes)) {
      if (!['position', 'tone', 'drift'].includes(name)) part.deleteAttribute(name);
    }
  }
  const mesh = new Mesh(mergeGeometries(parts, false), glowMaterial);
  for (const part of parts) part.dispose();
  mesh.name = 'glow';
  mesh.renderOrder = -1;
  // It drifts in the shader, a little beyond where it was built.
  mesh.geometry.computeBoundingSphere();
  mesh.geometry.boundingSphere.radius += 1;
  return mesh;
}

/** The lumps of one berg: [x, z, half width, height], in the numbers of a berg of size 1. */
const LUMPS = [[0, 0, 0.6, 0.6], [0.46, 0.2, 0.38, 0.34], [-0.44, 0.17, 0.32, 0.22]];
/** A berg is a little longer from side to side than from front to back. */
const SLIM = 0.82;

/** How far the foot of the lumps reaches from the middle, in one direction. */
function footAt(lumps, dx, dz) {
  let most = 0;
  for (const [x, z, r] of lumps) {
    const along = x * dx + (z / SLIM) * (dz / SLIM);
    const square = dx * dx + (dz / SLIM) ** 2;
    const inside = along * along - square * (x * x + (z / SLIM) ** 2 - r * r);
    if (inside >= 0) most = Math.max(most, (along + Math.sqrt(inside)) / square);
  }
  return most;
}

/**
 * An iceberg as they are: broken in flat faces, in two or three lumps, snow on
 * top, blue in the shade and towards the water. A table is flat on top, as the
 * bergs of the Antarctic are. It stands on y = 0, the height of the sea.
 * @param {() => number} rnd
 * @param {number} size
 * @param {{ light: string, shade: string, foot: string, shine: Shine }} ice
 * @param {{ table?: boolean }} [how]
 * @returns {any[]} the ice and its light water, one geometry each
 */
export function iceberg(rnd, size, ice, { table = false } = {}) {
  const position = [];
  const colors = [];
  const tri = (a, b, c, ca, cb = ca, cc = ca) => {
    position.push(...a, ...b, ...c);
    for (const { r, g, b: blue } of [ca, cb, cc]) colors.push(r, g, blue);
  };
  const [light, shade, foot] = [ice.light, ice.shade, ice.foot].map((c) => new Color(c));
  // The light of every place comes from the left and from above.
  const lit = (a, high) => {
    const k = Math.max(0, Math.min(1, 0.42 - 0.62 * Math.cos(a + 0.35) + (high - 0.35) * 0.55));
    return shade.clone().lerp(light, k);
  };

  // Two or three lumps, the small ones on either side.
  const mirror = rnd() < 0.5 ? -1 : 1;
  const lumps = LUMPS.slice(0, rnd() < 0.35 ? 2 : 3).map(([x, z, r, h], i) => [x * mirror, z, r, i ? h : h * (table ? 0.75 : 1)]);

  lumps.forEach(([dx, dz, r, high], lump) => {
    const flat = table && lump === 0;
    const n = lump ? 7 : 9;
    const angles = Array.from({ length: n }, (_, i) => ((i + (rnd() - 0.5) * 0.6) / n) * Math.PI * 2);
    const ring = (wide, y, rough, level = 0) => angles.map((a) => {
      const w = r * wide * (1 + (rnd() - 0.5) * rough) * size;
      return [dx * size + Math.cos(a) * w, high * size * (y + (rnd() - 0.5) * (rough * (1 - level))), dz * size + Math.sin(a) * w * SLIM];
    });
    const base = ring(1, -0.06, 0.16, 1);
    const mid = ring(flat ? 0.93 : 0.84, 0.44, 0.34);
    // A slanting top with a crest on one side, never an umbrella.
    const slant = (rnd() - 0.5) * (flat ? 0.12 : 0.5);
    const top = ring(flat ? 0.86 : 0.52, flat ? 0.9 : 0.78, flat ? 0.14 : 0.34, flat ? 0.6 : 0)
      .map(([x, y, z]) => [x, y + (x / size - dx) * slant * size, z]);
    const peak = flat
      ? [dx * size, high * size * 0.93, dz * size]
      : [(dx - (rnd() - 0.25) * r * 0.4) * size, high * size * 1.22, (dz - r * 0.2) * size];
    for (let i = 0; i < n; i += 1) {
      const j = (i + 1) % n;
      const a = angles[i] + Math.PI / n;
      const [low, up] = [lit(a, 0.1), lit(a, 0.62)];
      const wet = low.clone().lerp(foot, 0.75);
      tri(base[i], mid[i], mid[j], wet, low, low);
      tri(base[i], mid[j], base[j], wet, low, wet);
      tri(mid[i], top[i], top[j], low, up, up);
      tri(mid[i], top[j], mid[j], low, up, low);
      const cap = lit(a, 1).lerp(light, flat ? 0.85 : 0.45);
      tri(top[i], peak, top[j], cap, light, cap);
    }
  });

  const solid = geometryOf(position, colors, Array.from({ length: position.length / 3 }, (_, i) => i));
  // One band round all the lumps, so that no two lie over each other.
  const outline = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const [cos, sin] = [Math.cos(a), Math.sin(a)];
    const out = footAt(lumps, cos, sin) * size;
    return [cos * out, sin * out, cos, sin];
  });
  return [solid, band(outline, ice.shine, SHINE_LIFT, REACH.berg)];
}
