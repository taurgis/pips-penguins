/**
 * @file The northern lights: a dark and quiet sea with green and purple bands of
 * reflected light and the stars in it, and ice with an edge like cut crystal that
 * glows green. The camera looks down, so the sky is only seen in the water
 * (docs/architecture.md section 5). The ice stays light, so that every hat reads.
 */

import {
  BufferAttribute, BufferGeometry, Color, Mesh, ShaderMaterial,
} from 'three';
import { sway } from '../water/clock.js';
import { FAR } from './anchors.js';
import { createHaze, hazeMaterials } from './haze.js';
import { createPlace, smallFloe } from './kit.js';
import { iceberg } from './icebergs.js';
import { random, wobble } from './shapes.js';

const SEA = { deep: 0x0b1842, shallow: 0x1d3562, light: 0x9df3d0, wave: 0.35 };
/** A high, cool moon, green from the sky and violet from below. */
const LIGHT = { from: [-4, 12, 6], sun: '#e8efff', sky: '#cdfbe9', ground: '#7560b8' };

/** A tooth of the edge: this long, this deep into the ice. */
const TOOTH = { long: 0.56, deep: 0.075 };
/** The middle column keeps a straight edge: its mark reaches all the way to it. */
const STRAIGHT = 0.55;

/**
 * Straight cuts, one in and one out, like a crystal. Only inwards: the ice never
 * reaches further out than its spots and the wobble (anchors.js).
 * @param {number[][]} outline @param {number} seed
 */
export function facets(outline, seed) {
  const middle = outline.reduce((sum, [x]) => sum + x, 0) / outline.length;
  let along = 0;
  const cut = outline.map((point, i) => {
    const [x, z, nx, nz] = point;
    const last = outline[(i + outline.length - 1) % outline.length];
    if (i) along += Math.hypot(x - last[0], z - last[1]);
    const clear = Math.min(1, Math.max(0, (Math.abs(x - middle) - STRAIGHT) * 4));
    const saw = Math.abs(((along / TOOTH.long + seed * 0.37) % 1) * 2 - 1);
    const off = TOOTH.deep * clear * saw;
    return [x - nx * off, z - nz * off, nx, nz];
  });
  return wobble(cut, seed, 0.01);
}

export const ICE = {
  glow: 1.18,
  top: '#e9efff',
  rim: '#8dffcf',
  wall: '#6c63bd',
  foot: '#2a2a6a',
  middle: '#a6b2e4',
  spot: '#c3ccf3',
  spotMiddle: '#7b87c4',
  line: '#46559f',
  round: { out: 0.22, in: 0.1 },
  edge: facets,
};

/** The light water here is green, as the sky is that it lies under. */
const SHINE = { under: '#3fd8b0', water: '#1f7a8c', strength: 0.5 };
/** Dim ice for what is far off and drifts by. */
const BERG = { light: '#8fdcc4', shade: '#2b4078', foot: '#2f9c94', shine: SHINE };
const DRIFTING = {
  top: '#8ea2d8', rim: '#8ce8c6', wall: '#3f4f96', foot: '#1b2457', shine: SHINE,
};

/** Icebergs far off, two built in each step: [x, z, size, a table].
 * @type {[number, number, number, boolean?][]} */
const BERGS = [
  [-3.8, FAR.back - 3.6, 2], [4.4, FAR.back - 3, 1.7, true], [-FAR.x - 1.4, -5, 2.2, true], [FAR.x + 1.8, -5.2, 2.4],
  [-FAR.x - 3, 3, 1.8], [FAR.x + 2.8, 0.6, 1.6], [-FAR.x - 1.6, FAR.front + 1.4, 1.3], [FAR.x + 2, FAR.front + 0.4, 1.4, true],
];
const bergs = (first) => (d, rnd) => BERGS.slice(first, first + 2)
  .flatMap(([x, z, size, table]) => iceberg(rnd, size, BERG, { table }).map((g) => g.translate(x, -0.35, z)));

const place = createPlace({
  name: 'aurora',
  mist: { lift: -0.35, strength: 0.35, grey: 0.2 },
  sea: SEA,
  light: LIGHT,
  ice: ICE,
  far: [bergs(0), bergs(2), bergs(4), bergs(6)],
  drift: {
    // Only a few: the sea is quiet.
    at: [['left', 0.45, 0.95], ['right', -0.5, 1.05], ['back', 0.85, 0.8], ['front', -0.9, 0.7]],
    shape: (d, rnd, size) => smallFloe(DRIFTING, size, rnd() * 9),
  },
});

/* ------------------------------------------------------------- the lights */

const lightPaint = hazeMaterials(SEA, 1);
const GREEN = new Color('#3cf2a2');
const PURPLE = new Color('#a860f4');
const mixed = new Color();

/**
 * One curtain of light seen in the water: green towards the child, purple on the
 * far side, brighter and dimmer along its way.
 * @returns {import('./haze.js').Band}
 */
function curtain(z, half, most, phase, wide, lean) {
  return {
    from: -wide,
    to: wide,
    phase,
    z: (x) => z + lean * x + 0.45 * Math.sin(x * 0.6 + phase) + 0.18 * Math.sin(x * 1.5 + phase * 2),
    half: (x) => half * (0.8 + 0.2 * Math.sin(x * 0.9 + phase * 3)),
    tone: (x, side) => {
      mixed.copy(GREEN).lerp(PURPLE, Math.min(1, Math.max(0, 0.5 - side * 0.85 + 0.2 * Math.sin(x * 0.5 + phase))));
      const glow = 0.65 + 0.35 * Math.sin(x * 0.75 + phase * 1.7);
      return [mixed.r, mixed.g, mixed.b, most * glow * (1 - 0.3 * Math.abs(side))];
    },
  };
}

/**
 * Two curtains behind the floe and one far in front of Pip. On Battery saver the
 * bands are not see-through, so the two behind wave together and never cross.
 */
function curtainsOf(plan, preset) {
  const [halfX, halfZ] = plan.half;
  const wide = halfX + 9;
  const apart = preset !== 'saver';
  return [
    curtain(-halfZ - 1.05, 0.75, 0.62, 0.4, wide, 0.05),
    curtain(-halfZ - 3.3, 1.25, 0.72, apart ? 2.6 : 0.4, wide, apart ? -0.07 : 0.05),
    curtain(halfZ + 3.5, 0.9, 0.46, 4.1, wide, 0.06),
  ];
}

/* ------------------------------------------------------------------- stars */

const starMaterial = new ShaderMaterial({
  uniforms: { uSway: sway, uColour: { value: new Color('#fff4cf') } },
  vertexShader: /* glsl */`
	attribute vec3 star;
	uniform float uSway;
	void main() {
		// star: the middle in x and z, and its own time.
		float size = 0.72 + 0.28 * sin( uSway * 1.6 + star.z );
		vec3 at = vec3( star.x + ( position.x - star.x ) * size, position.y, star.y + ( position.z - star.y ) * size );
		gl_Position = projectionMatrix * modelViewMatrix * vec4( at, 1.0 );
	}
`,
  fragmentShader: /* glsl */`
	uniform vec3 uColour;
	void main() {
		gl_FragColor = vec4( uColour, 1.0 );
		#include <colorspace_fragment>
	}
`,
  toneMapped: false,
});
// Shared by every level: freeing one leaves it.
starMaterial.dispose = () => {};

/** Four-pointed stars in the water, none where the ice and Pip are. */
function starsOf(plan, preset) {
  const [halfX, halfZ] = plan.half;
  const rnd = random(11);
  const position = [];
  const star = [];
  const index = [];
  const count = preset === 'saver' ? 45 : 90;
  const clearX = halfX + 0.55;
  for (let n = 0; n < count;) {
    const x = (rnd() * 2 - 1) * 10;
    const z = (rnd() * 2 - 1) * 10;
    if (Math.abs(x) < clearX && z > -halfZ - 0.55 && z < halfZ + 2.3) continue;
    const big = n % 7 === 0 ? 0.13 : 0.045 + rnd() * 0.035;
    const thin = big * 0.24;
    const time = rnd() * 6.3;
    const base = position.length / 3;
    const points = [[0, -big], [thin, -thin], [big, 0], [thin, thin], [0, big], [-thin, thin], [-big, 0], [-thin, -thin]];
    for (const [dx, dz] of [[0, 0], ...points]) {
      position.push(x + dx, plan.water + 0.006, z + dz);
      star.push(x, z, time);
    }
    // Seen from above.
    for (let i = 0; i < points.length; i += 1) index.push(base, base + 1 + ((i + 1) % points.length), base + 1 + i);
    n += 1;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('star', new BufferAttribute(new Float32Array(star), 3));
  geometry.setIndex(index);
  const mesh = new Mesh(geometry, starMaterial);
  mesh.name = 'stars';
  return mesh;
}

/** @type {import('../../contracts.js').Place} */
export default {
  ...place,
  front(level, plan, preset) {
    const made = place.front(level, plan, preset);
    made.object.add(createHaze(curtainsOf(plan, preset), lightPaint, plan.water, preset), starsOf(plan, preset));
    return made;
  },
};
