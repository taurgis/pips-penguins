/**
 * @file The sea that hides what is under it (docs/architecture.md section 5):
 * one sheet, rings where somebody comes down, and the shadows of who is under.
 * The foam along the ice (`foam.js`) belongs to the floes of a level, so a
 * place puts it into `front` (places/kit.js). `object` stands at the height of
 * the sea; what is drawn on it takes x and z of the world.
 */

import { Group } from 'three';
import { tick } from './clock.js';
import { foamLook } from './foam.js';
import { createSheet } from './sheet.js';
import { createRings, createUnder } from './splashes.js';

/**
 * @param {import('../../contracts.js').QualityPreset} _preset the sea is the same at every quality
 * @returns {import('../../contracts.js').Water}
 */
export function createWater(_preset) {
  const object = new Group();
  object.name = 'water';
  const sheet = createSheet();
  const rings = createRings();
  const under = createUnder();
  object.add(sheet.mesh, under.mesh, rings.mesh);

  return {
    object,
    look(place, height) {
      sheet.look(place.sea);
      under.look(place.sea.deep);
      foamLook(place.sea.shallow);
      object.position.y = height;
    },
    ring(x, z, size = 1) {
      rings.add(x, z, size);
    },
    under: under.set,
    get busy() { return rings.busy; },
    update(dt, calm = false) {
      tick(dt, calm);
      rings.update();
    },
    dispose() {
      object.traverse((node) => {
        const mesh = /** @type {any} */ (node);
        mesh.geometry?.dispose();
        mesh.material?.dispose();
      });
      object.removeFromParent();
    },
  };
}
