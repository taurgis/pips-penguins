/**
 * @file Foam where the ice meets the sea: a white band round each floe that
 * ripples, and around it a skirt of light water. It lies on the sea and does not
 * lean with a floe. It is wide enough to stay under the edge of a floe that does.
 */

import {
  BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial,
} from 'three';
import { sway } from './clock.js';

/** How far above the sea it lies. */
const LIFT = 0.012;
/** From the inside to the outside: distance from the wall of the ice, and what the vertex is. */
const BAND = [[-0.26, 0], [0.17, 1]];
const SKIRT = [[0.62, 2]];

const vertexShader = /* glsl */`
	attribute vec2 foam;
	attribute vec2 out2;
	uniform float uSway;
	varying float vRow;
	void main() {
		vec3 at = position;
		float ripple = sin( foam.y * 5.0 + uSway * 2.1 ) * 0.6 + sin( foam.y * 2.3 - uSway * 1.3 ) * 0.4;
		at.xz += out2 * ripple * 0.045 * step( 0.5, foam.x );
		vRow = foam.x;
		gl_Position = projectionMatrix * modelViewMatrix * vec4( at, 1.0 );
	}
`;

const fragmentShader = /* glsl */`
	uniform vec3 uSkirt;
	varying float vRow;
	void main() {
		float white = 1.0 - smoothstep( 0.98, 1.06, vRow );
		vec3 colour = mix( uSkirt, vec3( 0.93, 0.98, 1.0 ), white );
		gl_FragColor = vec4( colour, mix( 0.42 * ( 2.0 - vRow ), 0.92, white ) );
		#include <colorspace_fragment>
	}
`;

const uniforms = { uSway: sway, uSkirt: { value: new Color(0x9fdcf0) } };

/** The band with the skirt, and on Battery saver the band alone, which nothing shines through. */
const soft = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, toneMapped: false });
const hard = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, toneMapped: false });
/** Shared by every level: not to be disposed of with one. */
export const FOAM_MATERIALS = [soft, hard];

/** The colour of the light water round the ice, by place. @param {number} colour */
export function foamLook(colour) {
  uniforms.uSkirt.value.setHex(colour);
}

/**
 * @param {readonly (readonly number[])[][]} loops one closed outline per floe:
 *   points [x, z, outX, outZ] of the wall of the ice, in the world
 * @param {number} water how high the sea stands
 * @param {import('../../contracts.js').QualityPreset} preset
 */
export function createFoam(loops, water, preset) {
  const rows = preset === 'saver' ? BAND : [...BAND, ...SKIRT];
  const position = [];
  const foam = [];
  const out = [];
  const index = [];
  for (const loop of loops) {
    const base = position.length / 3;
    let along = 0;
    // The first point comes again at the end, so that the ripple closes.
    for (let i = 0; i <= loop.length; i += 1) {
      const [x, z, nx, nz] = loop[i % loop.length];
      if (i) along += Math.hypot(x - loop[i - 1][0], z - loop[i - 1][1]);
      for (const [reach, row] of rows) {
        position.push(x + nx * reach, water + LIFT, z + nz * reach);
        foam.push(row, along);
        out.push(nx, nz);
      }
    }
    for (let i = 0; i < loop.length; i += 1) {
      for (let j = 0; j < rows.length - 1; j += 1) {
        const a = base + i * rows.length + j;
        const b = a + rows.length;
        // Seen from above.
        index.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('foam', new BufferAttribute(new Float32Array(foam), 2));
  geometry.setAttribute('out2', new BufferAttribute(new Float32Array(out), 2));
  geometry.setIndex(index);
  const mesh = new Mesh(geometry, preset === 'saver' ? hard : soft);
  mesh.name = 'foam';
  mesh.renderOrder = 1;
  return mesh;
}
