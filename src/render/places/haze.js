/**
 * @file Soft paint on the sea: bands of mist (the bay) and of reflected light (the
 * northern lights). A band is a flat strip that lies just above the sheet and
 * fades out at its sides. On High and Balanced it is see-through, on Battery
 * saver it is mixed with the colour of the sea in the shader and is not: bands
 * that are used there must not cross.
 */

import { BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial } from 'three';
import { sway } from '../water/clock.js';

/** Above the sea and under the foam and the rings. */
const LIFT = 0.004;
/** From one side of a band to the other. */
const ACROSS = [-1, -0.55, 0, 0.55, 1];

const vertexShader = /* glsl */`
	attribute vec4 tone;
	attribute float phase;
	uniform float uSway;
	uniform float uRays;
	varying vec4 vTone;
	varying vec2 vAt;
	varying float vPhase;
	void main() {
		vec3 at = position;
		at.z += 0.17 * uRays * sin( at.x * 0.7 + uSway * 0.23 + phase );
		at.x += 0.35 * ( 1.0 - uRays ) * sin( uSway * 0.11 + phase );
		vTone = tone;
		vAt = at.xz;
		vPhase = phase;
		gl_Position = projectionMatrix * modelViewMatrix * vec4( at, 1.0 );
	}
`;

/** Rays run towards the child: a reflection of the curtains of light. */
const fragmentShader = /* glsl */`
	uniform float uSway;
	uniform float uRays;
	uniform vec3 uDeep;
	uniform vec3 uShallow;
	uniform float uSoft;
	varying vec4 vTone;
	varying vec2 vAt;
	varying float vPhase;
	void main() {
		float ray = 0.64 + 0.36 * sin( vAt.x * 8.0 + 2.5 * sin( vAt.x * 1.7 + vPhase ) + uSway * 0.6 );
		float cover = vTone.a * mix( 1.0, ray, uRays );
		if ( cover < 0.02 ) discard;
		vec3 sea = mix( uDeep, uShallow, smoothstep( 5.0, -9.0, vAt.y ) );
		gl_FragColor = mix( vec4( mix( sea, vTone.rgb, cover ), 1.0 ), vec4( vTone.rgb, cover ), uSoft );
		#include <colorspace_fragment>
	}
`;

/**
 * The two materials of a place's bands. They are shared by every level, so
 * freeing a level (kit.js, `freeScenery`) leaves them.
 * @param {{ deep: number, shallow: number }} sea
 * @param {number} rays 1 for light with rays, 0 for mist
 */
export function hazeMaterials(sea, rays) {
  const uniforms = (soft) => ({
    uSway: sway,
    uRays: { value: rays },
    uDeep: { value: new Color(sea.deep) },
    uShallow: { value: new Color(sea.shallow) },
    uSoft: { value: soft },
  });
  const made = (soft) => {
    const material = new ShaderMaterial({
      uniforms: uniforms(soft), vertexShader, fragmentShader, transparent: soft > 0, depthWrite: soft === 0, toneMapped: false,
    });
    material.dispose = () => {};
    return material;
  };
  return { soft: made(1), hard: made(0) };
}

/**
 * One band, from x = `from` to x = `to`: its middle and half its width at `x`, its
 * colour and how much it covers there (`side` from -1 at the back to 1 at the
 * front), and where its waving starts.
 * @typedef {{ from: number, to: number, z: (x: number) => number, half: (x: number) => number,
 *   tone: (x: number, side: number) => [number, number, number, number], phase?: number }} Band
 */

/**
 * @param {Band[]} bands
 * @param {number} water how high the sea stands
 * @param {number} step distance between two points along a band
 */
function geometryOf(bands, water, step) {
  const position = [];
  const tone = [];
  const phase = [];
  const index = [];
  for (const band of bands) {
    const pieces = Math.max(2, Math.ceil((band.to - band.from) / step));
    const base = position.length / 3;
    for (let i = 0; i <= pieces; i += 1) {
      const x = band.from + ((band.to - band.from) * i) / pieces;
      // Nothing ends in a hard edge: a band fades in and out at its ends.
      const end = Math.min(1, i / 4, (pieces - i) / 4);
      for (const side of ACROSS) {
        const [r, g, b, a] = band.tone(x, side);
        position.push(x, water + LIFT, band.z(x) + side * band.half(x));
        tone.push(r, g, b, Math.abs(side) === 1 ? 0 : a * end);
        phase.push(band.phase ?? 0);
      }
    }
    for (let i = 0; i < pieces; i += 1) {
      for (let j = 0; j < ACROSS.length - 1; j += 1) {
        const a = base + i * ACROSS.length + j;
        const b = a + ACROSS.length;
        index.push(a, a + 1, b + 1, a, b + 1, b);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('tone', new BufferAttribute(new Float32Array(tone), 4));
  geometry.setAttribute('phase', new BufferAttribute(new Float32Array(phase), 1));
  geometry.setIndex(index);
  return geometry;
}

/**
 * All bands of one level as one drawing.
 * @param {Band[]} bands
 * @param {{ soft: ShaderMaterial, hard: ShaderMaterial }} materials
 * @param {number} water
 * @param {import('../../contracts.js').QualityPreset} preset
 */
export function createHaze(bands, materials, water, preset) {
  const geometry = geometryOf(bands, water, preset === 'saver' ? 0.7 : 0.35);
  const mesh = new Mesh(geometry, preset === 'saver' ? materials.hard : materials.soft);
  mesh.name = 'haze';
  mesh.renderOrder = -2;
  // It sways in the shader, a little beyond where it was built.
  geometry.computeBoundingSphere();
  geometry.boundingSphere.radius += 1;
  return mesh;
}
