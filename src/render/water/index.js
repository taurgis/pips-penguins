/**
 * @file The sea that hides what is under it. A stand-in from package A0, one flat
 * sheet; package G1 makes the water (docs/plan.md).
 */

import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

/** @param {import('../../contracts.js').QualityPreset} _preset */
export function createWater(_preset) {
  const material = new MeshBasicMaterial({ color: 0x2f6ea5 });
  const geometry = new PlaneGeometry(80, 80).rotateX(-Math.PI / 2);
  const object = new Group();
  object.add(new Mesh(geometry, material));
  return {
    object,
    /** @param {import('../../contracts.js').Place} place @param {number} height */
    look(place, height) {
      material.color.set(place.sea.deep);
      object.position.y = height;
    },
    /** @param {number} _dt */
    update(_dt) {},
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
