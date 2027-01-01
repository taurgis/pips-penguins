/**
 * @file A few snowflakes that fall behind Pip, as many as suits the weather of the place. They stay behind
 * him, so that none ever lies over a face. One drawing; in calm motion they hang still.
 */

import { CircleGeometry, InstancedMesh, MeshBasicMaterial, Object3D } from 'three';

/** How many fall in each place: a storm has most, a clear night few, and the warm evening of the party none. */
export const SNOW = Object.freeze({ floe: 55, slide: 55, crystal: 40, bay: 32, aurora: 22, storm: 90, party: 0 });

/** Where they fall, in Pip's units: across a tablet, on the water too, and behind him. */
const BOX = Object.freeze({ left: -3.6, right: 6.8, low: -1.2, high: 3.4, back: -2.6, front: -0.8 });
const MOST = Math.max(...Object.values(SNOW));

/** A number from 0 to 1 that is always the same for the same flake: no chance. */
const own = (flake, k) => (Math.sin(flake * 12.9898 + k * 78.233) * 43758.5453) % 1;
const part = (flake, k) => Math.abs(own(flake + 1, k));

export function createFlurry() {
  const geometry = new CircleGeometry(1, 8);
  const material = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.94, depthWrite: false, toneMapped: false });
  const mesh = new InstancedMesh(geometry, material, MOST);
  mesh.name = 'snow';
  mesh.frustumCulled = false;
  const flake = new Object3D();
  const high = BOX.high - BOX.low;

  /** @param {number} time seconds */
  function update(time) {
    for (let i = 0; i < mesh.count; i++) {
      const fall = (part(i, 1) * high + time * (0.14 + part(i, 4) * 0.14)) % high;
      const sway = Math.sin(time * (0.5 + part(i, 5)) + part(i, 6) * 7) * 0.09;
      flake.position.set(BOX.left + part(i, 0) * (BOX.right - BOX.left) + sway, BOX.high - fall, BOX.back + part(i, 2) * (BOX.front - BOX.back));
      flake.scale.setScalar(0.017 + part(i, 3) ** 2 * 0.022);
      flake.updateMatrix();
      mesh.setMatrixAt(i, flake.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  update(0);

  return {
    mesh,
    /** @param {string} place */
    look(place) { mesh.count = SNOW[place] ?? SNOW.floe; },
    update,
    dispose() {
      mesh.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
