/**
 * @file What lies on the sea where something happens: rings where somebody comes
 * down, and the shadow and bubbles of who is under. Each kind is one drawing with
 * a fixed number of places, so that nothing is made while they move.
 */

import {
  Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh,
  PlaneGeometry, ShaderMaterial,
} from 'three';
import { now, sway } from './clock.js';

/** Rings at the same time, and seconds that one lasts. */
export const RINGS = 16;
export const RING_S = 0.9;
/** Swimmers under water at the same time. */
export const UNDER = 20;

const ringShader = {
  vertexShader: /* glsl */`
	attribute vec4 spot;
	uniform float uNow;
	varying vec2 vAt;
	varying float vAge;
	void main() {
		vAge = ( uNow - spot.z ) / ${RING_S.toFixed(2)};
		vAt = position.xz * 2.0;
		float wide = vAge >= 0.0 && vAge < 1.0 ? spot.w : 0.0;
		vec3 at = vec3( spot.x + position.x * wide * 1.7, 0.024, spot.y + position.z * wide * 1.7 );
		gl_Position = projectionMatrix * modelViewMatrix * vec4( at, 1.0 );
	}
`,
  fragmentShader: /* glsl */`
	varying vec2 vAt;
	varying float vAge;
	void main() {
		float r = length( vAt );
		float big = mix( 0.3, 0.92, 1.0 - ( 1.0 - vAge ) * ( 1.0 - vAge ) );
		float wide = mix( 0.11, 0.03, vAge );
		float line = smoothstep( wide, wide * 0.4, abs( r - big ) );
		float inner = smoothstep( wide * 0.7, wide * 0.3, abs( r - big * 0.62 ) ) * 0.6;
		float cover = max( line, inner ) * ( 1.0 - vAge * vAge );
		if ( cover < 0.02 ) discard;
		gl_FragColor = vec4( 1.0, 1.0, 1.0, cover );
		#include <colorspace_fragment>
	}
`,
};

const underShader = {
  vertexShader: /* glsl */`
	attribute vec4 spot;
	varying vec2 vAt;
	varying float vShows;
	varying float vOwn;
	void main() {
		// Long side along the way it swims: turn 0 looks towards +z.
		vec2 ahead = vec2( sin( spot.z ), cos( spot.z ) );
		vec2 side = vec2( ahead.y, -ahead.x );
		vec2 p = vec2( position.x * 0.9, position.z * 1.7 );
		vec2 on = spot.xy + side * p.x + ahead * ( p.y - 0.28 );
		vAt = p - vec2( 0.0, 0.28 );
		vShows = spot.w;
		vOwn = float( gl_InstanceID );
		vec3 at = vec3( on.x, 0.018, on.y );
		gl_Position = projectionMatrix * modelViewMatrix * vec4( at, 1.0 );
	}
`,
  fragmentShader: /* glsl */`
	uniform float uSway;
	uniform vec3 uShade;
	varying vec2 vAt;
	varying float vShows;
	varying float vOwn;
	void main() {
		float body = smoothstep( 1.05, 0.7, length( vAt / vec2( 0.27, 0.43 ) ) );
		float bubbles = 0.0;
		for ( int i = 0; i < 3; i++ ) {
			float t = fract( uSway * 0.7 + float( i ) / 3.0 + vOwn * 0.37 );
			vec2 c = vec2( sin( float( i ) * 2.4 + vOwn ) * 0.13, -0.3 - t * 0.55 );
			float r = 0.035 + 0.035 * t;
			float d = length( vAt - c );
			bubbles = max( bubbles, smoothstep( r + 0.012, r, d ) * ( 1.0 - smoothstep( r * 0.45, r * 0.6, r - d ) * 0.6 ) * ( 1.0 - t * 0.6 ) );
		}
		float cover = max( body * 0.45, bubbles * 0.85 ) * vShows;
		if ( cover < 0.02 ) discard;
		gl_FragColor = vec4( mix( uShade, vec3( 1.0 ), step( body * 0.45, bubbles * 0.85 ) ), cover );
		#include <colorspace_fragment>
	}
`,
};

/** A square on the sea, drawn once for each of its `places`. */
function pool(name, places, { vertexShader, fragmentShader }, uniforms) {
  const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const geometry = new InstancedBufferGeometry();
  geometry.index = flat.index;
  geometry.setAttribute('position', flat.attributes.position);
  const spots = new InstancedBufferAttribute(new Float32Array(places * 4), 4);
  spots.setUsage(DynamicDrawUsage);
  geometry.setAttribute('spot', spots);
  geometry.instanceCount = 0;
  const material = new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, toneMapped: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  // Its places are in the shader, not in the geometry.
  mesh.frustumCulled = false;
  mesh.visible = false;
  return { mesh, geometry, spots };
}

export function createRings() {
  const { mesh, geometry, spots } = pool('rings', RINGS, ringShader, { uNow: now });
  mesh.renderOrder = 3;
  let next = 0;
  let last = -Infinity;
  return {
    mesh,
    /** @param {number} x @param {number} z @param {number} size 1 for one penguin */
    add(x, z, size) {
      spots.setXYZW(next, x, z, now.value, size);
      spots.needsUpdate = true;
      next = (next + 1) % RINGS;
      geometry.instanceCount = Math.min(RINGS, geometry.instanceCount + 1);
      last = now.value;
      mesh.visible = true;
    },
    /** A ring still spreads. */
    get busy() { return now.value - last < RING_S; },
    update() {
      if (mesh.visible && !this.busy) {
        mesh.visible = false;
        geometry.instanceCount = 0;
        next = 0;
      }
    },
  };
}

export function createUnder() {
  const shade = { value: new Color(0x123a63) };
  const { mesh, geometry, spots } = pool('under', UNDER, underShader, { uSway: sway, uShade: shade });
  mesh.renderOrder = 2;
  return {
    mesh,
    /** @param {number} colour */
    look(colour) {
      shade.value.setHex(colour).multiplyScalar(0.3);
    },
    /**
     * Everybody who is under in this picture. The list is read at once and may
     * be used again.
     * @param {readonly { x: number, z: number, turn: number, k: number }[]} list
     *   `k` from 0 to 1: how well the shadow shows
     * @param {number} [count] how many of the list count
     */
    set(list, count = list.length) {
      const n = Math.min(UNDER, count);
      for (let i = 0; i < n; i += 1) spots.setXYZW(i, list[i].x, list[i].z, list[i].turn, list[i].k);
      spots.needsUpdate = true;
      geometry.instanceCount = n;
      mesh.visible = n > 0;
    },
  };
}
