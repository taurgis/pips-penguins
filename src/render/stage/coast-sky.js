/**
 * @file What is soft on the start screen: two or three painted clouds that drift
 * very slowly over the mountains, the veils of snow of the storm, and the light
 * water round the ice (places/icebergs.js). One drawing.
 */

import {
  BufferAttribute, BufferGeometry, Color, ShaderMaterial,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wave } from './coast-brush.js';
import { HORIZON, WATER } from './layout.js';

/** A cloud that leaves on the right comes back on the left: half the way round. */
export const SKY_HALF = 11;

/**
 * One soft cloud: a few ovals, thick in the middle and nothing at their edge.
 * `drift` is where its middle is and how fast it goes, in units a second.
 */
export function cloud({ x, high, wide, colour, speed = 0, thick = 0.62, seed }) {
  const { r, g, b } = new Color(colour);
  const position = [];
  const tone = [];
  const drift = [];
  const z = HORIZON - 0.15;
  const n = 18;
  // Three ovals: every one more is painted over the others again.
  const puffs = [[-0.34, -0.03, 0.5, 0.2], [0.3, -0.01, 0.55, 0.21], [-0.02, 0.08, 0.38, 0.2]];
  puffs.forEach(([dx, dy, rx, ry], p) => {
    const cx = x + dx * wide + (wave(p, seed) - 0.5) * 0.1 * wide;
    const cy = WATER + high + dy * wide * 0.5;
    const ring = (k, i) => {
      const a = (i / n) * Math.PI * 2;
      return [cx + Math.cos(a) * rx * wide * k, cy + Math.sin(a) * ry * wide * k, z + p * 0.002];
    };
    const corner = (at, alpha) => {
      position.push(...at);
      tone.push(r, g, b, alpha * thick);
      drift.push(x, speed);
    };
    for (let i = 0; i < n; i += 1) {
      corner([cx, cy, z + p * 0.002], 0.85);
      corner(ring(0.62, i), 0.7);
      corner(ring(0.62, i + 1), 0.7);
      corner(ring(0.62, i), 0.7);
      corner(ring(1, i), 0);
      corner(ring(1, i + 1), 0);
      corner(ring(0.62, i), 0.7);
      corner(ring(1, i + 1), 0);
      corner(ring(0.62, i + 1), 0.7);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('tone', new BufferAttribute(new Float32Array(tone), 4));
  geometry.setAttribute('drift', new BufferAttribute(new Float32Array(drift), 2));
  geometry.setIndex([...Array(position.length / 3).keys()]);
  return geometry;
}

/** The warm glow round a lamp: full in the middle, nothing at its edge. */
export function halo({ x, high, z, reach, colour, thick = 0.75 }) {
  const { r, g, b } = new Color(colour);
  const n = 12;
  const position = [x, WATER + high, z];
  const tone = [r, g, b, thick];
  for (let i = 0; i <= n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    position.push(x + Math.cos(a) * reach, WATER + high + Math.sin(a) * reach, z);
    tone.push(r, g, b, 0);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('tone', new BufferAttribute(new Float32Array(tone), 4));
  geometry.setAttribute('drift', new BufferAttribute(new Float32Array((n + 2) * 2), 2));
  geometry.setIndex(Array.from({ length: n }, (_, i) => [0, i + 1, i + 2]).flat());
  return geometry;
}

/** Glued into one, the far ones first. */
export function gather(parts) {
  const merged = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return merged;
}

/** @param {{ value: number }} time seconds of drifting so far */
export function softMaterial(time) {
  return new ShaderMaterial({
    uniforms: { uTime: time },
    vertexShader: /* glsl */`
	attribute vec4 tone;
	attribute vec2 drift;
	uniform float uTime;
	varying vec4 vTone;
	void main() {
		vec3 at = position;
		at.x += mod( drift.x + drift.y * uTime + ${SKY_HALF}.0, ${SKY_HALF * 2}.0 ) - ${SKY_HALF}.0 - drift.x;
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
}
