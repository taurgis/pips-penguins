/**
 * @file The foam where the water laps at Pip's floe: a white rim along the floe's own edge, whatever its
 * shape, and a thin ring of foam a little further out. It breathes with the swell.
 */

import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial } from 'three';

/** Steps round the floe. */
const STEPS = 160;
/** The two rings, from the floe's edge out: `[offset, wave, phase, alpha]` of the inner and the outer line. */
const RINGS = [
  [[-0.05, 0, 0, 1], [0.1, 0.02, 0, 0.95]],
  [[0.19, 0.022, 0.5, 0.6], [0.225, 0.026, 0.8, 0.45]],
];
/** How much wider the foam lies at the height of the swell. */
const BREATH = 0.008;
const WHITE = new Color('#ffffff');

/**
 * Evenly spaced points round a closed line of [x, z], with the way out at each.
 * @param {readonly (readonly number[])[]} line
 */
function round(line) {
  const lengths = [0];
  for (let i = 1; i <= line.length; i++) {
    const [a, b] = [line[i - 1], line[i % line.length]];
    lengths.push(lengths[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  let k = 0;
  const points = Array.from({ length: STEPS }, (_, i) => {
    const along = (i / STEPS) * lengths[line.length];
    while (lengths[k + 1] < along) k += 1;
    const t = (along - lengths[k]) / (lengths[k + 1] - lengths[k] || 1);
    const [a, b] = [line[k], line[(k + 1) % line.length]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
  return points.map((point, i) => {
    const [a, b] = [points[(i + STEPS - 1) % STEPS], points[(i + 1) % STEPS]];
    let [x, z] = [b[1] - a[1], a[0] - b[0]];
    const long = (Math.hypot(x, z) || 1) * (x * point[0] + z * point[1] < 0 ? -1 : 1);
    [x, z] = [x / long, z / long];
    return { point, out: [x, z] };
  });
}

/**
 * @param {readonly (readonly number[])[]} edge the floe's outline as [x, z] round its own middle
 * @param {number} height where the water's light lies
 * @param {number} middle how far forward the floe's middle lies
 */
export function createFoam(edge, height, middle) {
  const at = [];
  const colour = [];
  const index = [];
  const steps = round(edge);
  for (const ring of RINGS) {
    const first = at.length / 3;
    steps.forEach(({ point: [x, z], out }, i) => {
      const turn = (i / STEPS) * Math.PI * 2;
      for (const [offset, wave, phase, alpha] of ring) {
        const far = offset + wave * (Math.sin(turn * 9 + phase) + 0.7 * Math.sin(turn * 14 + phase * 2.3));
        at.push(x + out[0] * far, 0, z + out[1] * far);
        colour.push(1, 1, 1, alpha);
      }
      const [a, b] = [first + i * 2, first + ((i + 1) % STEPS) * 2];
      index.push(a, a + 1, b, a + 1, b + 1, b);
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colour), 4));
  geometry.setIndex(index);
  const material = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: DoubleSide });
  const mesh = new Mesh(geometry, material);
  mesh.name = 'foam';
  mesh.position.set(0, height, middle);
  return {
    mesh,
    /** In the place's own light. @param {string} haze */
    look(haze) { material.color.set(haze).lerp(WHITE, 0.8); },
    /** @param {number} time seconds; 0 lies still */
    update(time) {
      const wide = 1 + BREATH * Math.sin(time * 1.3);
      mesh.scale.set(wide, 1, wide);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
