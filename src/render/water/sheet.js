/**
 * @file The sea itself: one flat sheet that cannot be seen through, so that it
 * hides what is below it. The light on it is painted: darker near the child and
 * lighter far away, a slow swell, and short strokes of light that move.
 */

import {
  Color, Mesh, PlaneGeometry, ShaderMaterial,
} from 'three';
import { withMist } from '../engine/materials.js';
import { sway } from './clock.js';

/** Wide and deep enough for a tablet on its side. */
const SIZE = 90;

const vertexShader = /* glsl */`
	varying vec2 vAt;
	void main() {
		vec4 at = modelMatrix * vec4( position, 1.0 );
		vAt = at.xz;
		gl_Position = projectionMatrix * viewMatrix * at;
	}
`;

const fragmentShader = /* glsl */`
	uniform float uSway;
	uniform float uWave;
	uniform vec3 uDeep;
	uniform vec3 uShallow;
	uniform vec3 uLight;
	varying vec2 vAt;

	float dice( vec2 cell ) { return fract( sin( dot( cell, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }

	void main() {
		// Lighter towards the back, where the sky is mirrored.
		vec3 colour = mix( uDeep, uShallow, smoothstep( 5.0, -9.0, vAt.y ) );
		float swell = sin( vAt.x * 0.55 + vAt.y * 1.15 + uSway * 0.7 * uWave ) * sin( vAt.x * 0.31 - vAt.y * 0.47 - uSway * 0.43 * uWave );
		colour = mix( colour, uShallow, 0.22 * smoothstep( 0.15, 1.0, swell ) );
		colour *= 1.0 - 0.07 * smoothstep( 0.3, 1.0, -swell );

		// One stroke of light in some of the cells: a wavy line that comes and goes.
		vec2 size = vec2( 2.1, 1.35 );
		vec2 cell = floor( vAt / size );
		float chance = dice( cell );
		if ( chance > 0.5 ) {
			vec2 p = vAt - ( cell + 0.5 ) * size;
			p -= ( vec2( dice( cell + 3.1 ), dice( cell + 7.7 ) ) - 0.5 ) * vec2( 0.9, 0.55 );
			p.x += sin( uSway * 0.5 * uWave + chance * 40.0 ) * 0.12;
			float len = 0.24 + 0.2 * dice( cell + 1.3 );
			float line = abs( p.y - 0.055 * sin( p.x / len * 3.1416 ) );
			float shape = smoothstep( 0.04, 0.016, line ) * smoothstep( len, len * 0.45, abs( p.x ) );
			float shows = 0.34 + 0.3 * sin( uSway * 0.9 * uWave + chance * 90.0 );
			colour = mix( colour, uLight, shape * max( 0.0, shows ) );
		}
		gl_FragColor = vec4( colour, 1.0 );
		#include <colorspace_fragment>
	}
`;

export function createSheet() {
  const uniforms = {
    uSway: sway,
    uWave: { value: 1 },
    uDeep: { value: new Color() },
    uShallow: { value: new Color() },
    uLight: { value: new Color() },
  };
  // Pushed back a hair, or the foam that lies on it shows through only in places.
  const material = withMist(new ShaderMaterial({
    uniforms, vertexShader, fragmentShader, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8,
  }));
  const mesh = new Mesh(new PlaneGeometry(SIZE, SIZE, 8, 8).rotateX(-Math.PI / 2), material);
  mesh.name = 'sheet';

  return {
    mesh,
    /** @param {import('../../contracts.js').Place['sea']} sea */
    look(sea) {
      uniforms.uDeep.value.setHex(sea.deep);
      uniforms.uShallow.value.setHex(sea.shallow);
      uniforms.uLight.value.setHex(sea.light);
      uniforms.uWave.value = sea.wave ?? 1;
    },
  };
}
