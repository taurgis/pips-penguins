/** What lives in the sea round the floes (render/scene/life.js): it is there, rests, hides and keeps off the ice. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Group, Vector3 } from 'three';
import { LEVELS } from '../../../src/levels/index.js';
import { createLife } from '../../../src/render/scene/life.js';
import { PARTS, placeOf } from '../../../src/shared/campaign.js';
import { planOf, WATER } from '../../../src/shared/floe.js';

const PLACES = [...new Set(PARTS)];

/** One level of a place for each size of floe and each turn of who swims there. */
function levelsOf(place) {
  const found = new Map();
  for (const level of LEVELS.filter((one) => placeOf(one.id) === place)) {
    found.set(`${planOf(level).half} ${level.id % 2}`, level);
  }
  return [...found.values()];
}

function meshes(scene) {
  const found = [];
  scene.traverse((object) => {
    if (object.isMesh) found.push(object);
  });
  return found;
}

/** Every corner of a drawing as it is seen now, bones and all. */
function corners(mesh) {
  const { count } = mesh.geometry.getAttribute('position');
  return Array.from({ length: count }, (_, i) => mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld));
}

const picture = (scene) => {
  scene.updateMatrixWorld(true);
  return meshes(scene).flatMap((mesh) => corners(mesh).flatMap((v) => v.toArray()));
};

function shown(place, level) {
  const scene = new Group();
  const life = createLife(scene);
  life.show(place, level, /** @type {any} */ ('high'));
  return { scene, life };
}

for (const place of PLACES) {
  test(`${place}: something lives there, moves, rests in calm motion and hides in "Extra clear"`, () => {
    for (const level of levelsOf(place)) {
      const { scene, life } = shown(place, level);
      assert.ok(meshes(scene).length > 0);
      const before = picture(scene).join();
      // A swimmer is away for some seconds between two crossings.
      assert.ok(Array.from({ length: 40 }).some(() => {
        life.update(0.5, false);
        return picture(scene).join() !== before;
      }));
      life.update(0.1, true);
      const still = picture(scene);
      life.update(5, true);
      assert.deepEqual(picture(scene), still);
      life.setExtraClear(true);
      assert.equal(scene.getObjectByName('life')?.visible, false);
      life.dispose();
      assert.equal(scene.children.length, 0);
    }
  });
}

test('a few draw calls and triangles of its own', () => {
  let calls = 0;
  let triangles = 0;
  for (const place of PLACES) {
    for (const level of levelsOf(place)) {
      const { scene, life } = shown(place, level);
      const all = meshes(scene);
      calls = Math.max(calls, all.length);
      triangles = Math.max(triangles, all.reduce((sum, mesh) => sum + mesh.geometry.index.count / 3, 0));
      life.dispose();
    }
  }
  assert.ok(calls <= 4, `${calls} calls`);
  assert.ok(triangles <= 8000, `${triangles} triangles`);
});

/** Where the camera looks from (scene/fit.js): a corner is seen over this spot of the ice. */
const DOWN = (56 * Math.PI) / 180;
const TOWARDS = new Vector3(0, Math.sin(DOWN), Math.cos(DOWN));

test('what swims stays under the ice, and no balloon is seen over it', () => {
  for (const place of PLACES) {
    for (const level of levelsOf(place)) {
      const [hx, hz] = planOf(level).half;
      const { scene, life } = shown(place, level);
      for (let t = 0; t < 60; t += 1) {
        life.update(1, false);
        scene.updateMatrixWorld(true);
        for (const mesh of meshes(scene)) {
          const all = corners(mesh);
          const lies = all.every((v) => v.y < 0);
          if (lies) {
            assert.ok(all.some((v) => v.y > WATER), `${place}, level ${level.id}: under the sea`);
            continue;
          }
          for (const v of all) {
            v.addScaledVector(TOWARDS, -v.y / TOWARDS.y);
            const over = Math.min(hx - Math.abs(v.x), hz - Math.abs(v.z));
            assert.ok(over < 0.02, `${place}, level ${level.id}: ${over.toFixed(2)} over the ice`);
          }
        }
      }
      life.dispose();
    }
  }
});
