/** The whale bay and the northern lights: budgets, the swimmers' way, the ice, and how the whale moves. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Color, PerspectiveCamera, Vector3 } from 'three';
import { EXAMPLES, LEVELS } from '../../../docs/reference/rules/levels.mjs';
import drafts from '../../../docs/reference/level-variety/data/levels200.json' with { type: 'json' };
import { sceneInk } from '../../../src/render/engine/materials.js';
import { WOBBLE } from '../../../src/render/places/anchors.js';
import { ICE as AURORA_ICE } from '../../../src/render/places/aurora.js';
import { ICE as BAY_ICE } from '../../../src/render/places/bay.js';
import {
  blowAt, createWhale, foamOf, inSight, nextSpot, PERIOD, poseAt, RESTING, spotsFor,
} from '../../../src/render/places/bay-whale.js';
import { freeScenery, placeFor } from '../../../src/render/places/index.js';
import { now, sway } from '../../../src/render/water/clock.js';
import { planOf } from '../../../src/shared/floe.js';
import { createLane } from '../../../src/shared/lane.js';

const NAMES = ['bay', 'aurora'];
const PRESETS = ['high', 'balanced', 'saver'];
const FULLEST = {
  id: 999, place: 'bay', floes: 2, pip: 'left', plan: [],
  rows: ['......', '......', '......', '......', '......'],
  floor: ['x.#~ox', '.#~o..', '..#...', '.o~#..', 'x.o~#x'],
};
const SHAPES = [...new Map([...LEVELS, ...EXAMPLES, ...drafts, FULLEST].map((level) => (
  [`${level.rows[0].length}x${level.rows.length} ${level.floor?.join('') ?? ''} ${level.floes ?? ''} ${level.pip ?? ''}`, level]
))).values()];
const SIZES = [...new Map(SHAPES.map((level) => (
  [`${level.rows[0].length}x${level.rows.length} ${level.floes ?? ''} ${level.pip ?? ''}`, level]
))).values()];

function meshes(object) {
  const found = [];
  object.updateWorldMatrix(true, true);
  object.traverse((node) => {
    if (node.isMesh) found.push(node);
  });
  return found;
}

/** The corners of a mesh, where they are in the world. */
function corners(mesh) {
  const at = mesh.geometry.attributes.position;
  return Array.from({ length: at.count }, (_, i) => new Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld));
}

/** What the engine draws of it in one frame (render/engine/Engine.js). */
function cost(objects, preset) {
  let calls = 0;
  let triangles = 0;
  for (const mesh of objects.flatMap(meshes)) {
    if (mesh.material === sceneInk && preset !== 'high') continue;
    calls += 1;
    triangles += (mesh.geometry.index ?? mesh.geometry.attributes.position).count / 3;
  }
  return { calls, triangles };
}

const named = (object, ...names) => object.children.filter((child) => names.includes(child.name));

test('scenery, drifting ice, mist or light and the whale keep to the budget of a place', () => {
  // docs/architecture.md section 5: High, then half and a fifth of the triangles.
  const most = { calls: [14, 10, 7], triangles: [45_000, 22_500, 9_000] };
  for (const name of NAMES) {
    for (const [at, preset] of PRESETS.entries()) {
      const place = placeFor(name);
      const scenery = place.build(preset);
      for (const level of SIZES) {
        const front = place.front(level, planOf(level), preset);
        const own = [scenery, ...named(front.object, 'drift', 'haze', 'stars', 'whale', 'glow')];
        const { calls, triangles } = cost(own, preset);
        assert.ok(calls <= most.calls[at], `${name}, ${preset}, level ${level.id}: ${calls} calls`);
        assert.ok(triangles <= most.triangles[at], `${name}, ${preset}, level ${level.id}: ${triangles} triangles`);
        const floes = cost(front.floes.flatMap((floe) => named(floe, 'ice')), preset);
        assert.ok(floes.calls <= [6, 4, 3][at], `${name}, ${preset}, level ${level.id}: ${floes.calls} calls of ice`);
        assert.ok(floes.triangles <= [8_000, 4_000, 1_600][at], `${name}, ${preset}, level ${level.id}: ${floes.triangles} of ice`);
        freeScenery(front.object);
      }
      freeScenery(scenery);
    }
  }
});

test('the ice of both reaches no further than the plan says, and every spot has ice under it', () => {
  for (const name of NAMES) {
    for (const level of SHAPES) {
      const plan = planOf(level);
      for (const preset of ['high', 'saver']) {
        const front = placeFor(name).front(level, plan, preset);
        for (const [n, floe] of front.floes.entries()) {
          const { middle, half } = plan.floes[n];
          for (const { x, z } of named(floe, 'ice').flatMap(meshes).flatMap(corners)) {
            assert.ok(Math.abs(x - middle) <= half + WOBBLE + 1e-6, `${name}, level ${level.id}: x ${x}`);
            assert.ok(Math.abs(z) <= plan.half[1] + WOBBLE + 1e-6, `${name}, level ${level.id}: z ${z}`);
          }
        }
        freeScenery(front.object);
      }
    }
  }
});

test('nothing that stands above the water comes near the swimmers, the whale at no moment of its dive', () => {
  for (const name of NAMES) {
    const place = placeFor(name);
    const scenery = place.build('high');
    for (const level of SIZES) {
      const plan = planOf(level);
      const lane = createLane(plan);
      const way = [];
      for (let n = 0; n < lane.places; n += 1) for (let t = 0; t < 8; t += 0.25) way.push(lane.at(n, t));
      const near = (mesh, room) => corners(mesh).filter(({ x, y, z }) => y > plan.water + 0.05
        && way.some((at) => Math.hypot(at.x - x, at.z - z) < room));
      const front = place.front(level, plan, 'high');
      for (const mesh of [scenery, ...named(front.object, 'drift')].flatMap(meshes)) {
        if (mesh.userData.ink) continue;
        const room = mesh.parent.name === 'drift' || mesh.name === 'drift' ? 0.75 : 0.5;
        assert.equal(near(mesh, room).length, 0, `${name}, level ${level.id}, ${mesh.name}`);
      }
      for (const whale of named(front.object, 'whale')) {
        const { pose, spots } = whale.userData;
        for (const spot of spots) {
          for (let t = 0; t <= 18.4; t += 0.4) {
            pose(t, spot);
            for (const mesh of meshes(whale).filter((m) => !m.userData.ink && m.visible && m.parent.visible)) {
              const found = near(mesh, 0.5);
              assert.equal(found.length, 0, `level ${level.id}, ${mesh.name} at ${t.toFixed(1)}: ${JSON.stringify(found[0])}`);
            }
          }
        }
      }
      freeScenery(front.object);
    }
    freeScenery(scenery);
  }
});

test('the whale comes up and blows three times, lifts its tail, and is then gone', () => {
  const front = placeFor('bay').front(LEVELS[0], planOf(LEVELS[0]), 'high');
  const [whale] = named(front.object, 'whale');
  const { pose, spots } = whale.userData;
  const water = planOf(LEVELS[0]).water;
  const part = (name) => meshes(whale).find((mesh) => mesh.name === name);
  const top = (name) => Math.max(...corners(part(name)).map((p) => p.y));
  pose(0, spots[0]);
  assert.ok(top('whale body') < water && top('whale tail') < water, 'it starts under water');
  let clouds = 0;
  let clouded = false;
  let flukes = 0;
  for (let t = 0; t < PERIOD; t += 0.1) {
    pose(t, spots[0]);
    const now2 = Boolean(blowAt(t));
    if (now2 && !clouded) {
      clouds += 1;
      assert.ok(top('whale body') > water, `the blowholes are out when it blows, at ${t.toFixed(1)}`);
    }
    clouded = now2;
    flukes = Math.max(flukes, top('whale tail') - water);
  }
  assert.equal(clouds, 3);
  assert.ok(flukes > 0.9, `the flukes come up ${flukes}`);
  pose(PERIOD - 1, spots[0]);
  assert.ok(top('whale body') < water && top('whale tail') < water, 'it rests under water between visits');
  freeScenery(front.object);
});

test('the whale never jumps from one picture to the next', () => {
  for (let t = 0; t < 18; t += 1 / 30) {
    const [a, b] = [poseAt(t), poseAt(t + 1 / 30)];
    for (const key of ['y', 'pitch', 'bend', 'along', 'foam', 'at']) {
      assert.ok(Math.abs(b[key] - a[key]) < 0.12, `${key} at ${t.toFixed(2)}: ${a[key]} to ${b[key]}`);
    }
  }
});

test('the foam and the flippers go with the back: nothing on the water where nothing is', () => {
  for (let t = 0; t < PERIOD; t += 0.05) {
    const p = poseAt(t);
    if (p.pitch > -0.4 && p.y < -0.65) assert.equal(foamOf(p), 0, `at ${t.toFixed(2)}`);
  }
  assert.ok(foamOf(poseAt(2.6)) > 1);
  assert.ok(foamOf(poseAt(15.5)) > 0.5, 'round the stock of the tail');
});

test('it takes turns between the spots that are on the screen', () => {
  const plan = planOf(LEVELS[2]);
  const spots = spotsFor(plan);
  const camera = new PerspectiveCamera(22, 1024 / 768, 1, 200);
  camera.position.set(0, 34, 23);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  const shown = spots.map((spot) => inSight(spot, plan.water, camera));
  assert.ok(shown.every((s) => s === 1), `all four from far off: ${shown}`);
  assert.deepEqual([0, 1, 2, 3].map((before) => nextSpot(spots, plan.water, camera, before)), [1, 2, 3, 0]);
  // Close by, only what is in view.
  camera.position.set(0, 14, 9.4);
  camera.updateMatrixWorld(true);
  const chosen = nextSpot(spots, plan.water, camera, 0);
  assert.equal(inSight(spots[chosen], plan.water, camera), Math.max(...spots.map((spot) => inSight(spot, plan.water, camera))));
});

test('in calm motion the whale lies still at the top of the water', () => {
  const plan = planOf(LEVELS[0]);
  const whale = createWhale(plan, 'balanced');
  const trunk = meshes(whale).find((mesh) => mesh.name === 'whale body');
  const camera = new PerspectiveCamera(22, 1, 1, 200);
  camera.position.set(0, 24, 16);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  const height = () => Math.max(...corners(trunk).map((p) => p.y));
  const draw = (moves) => {
    now.value += 0.1;
    sway.value += moves ? 0.1 : 0;
    trunk.onBeforeRender(null, null, camera);
    return height();
  };
  for (let i = 0; i < 100; i += 1) draw(true);
  const still = draw(false);
  assert.ok(still > plan.water, 'it lies where it is seen');
  for (let i = 0; i < 50; i += 1) assert.equal(draw(false), still);
  const cloud = meshes(whale).find((mesh) => mesh.name === 'whale blow');
  assert.equal(cloud.visible, false);
  assert.equal(RESTING.pitch, 0);
  freeScenery(whale);
});

test('the ice of both can be read without colour: marks, block, hole and snow', () => {
  const lightness = (colour) => {
    const { r, g, b } = new Color(colour);
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
  };
  for (const ice of [BAY_ICE, AURORA_ICE]) {
    const apart = (a, b, least) => assert.ok(Math.abs(lightness(a) - lightness(b)) >= least, `${a} and ${b}`);
    apart(ice.top, ice.middle, 14);
    apart(ice.top, ice.spot, 8);
    apart(ice.middle, ice.spotMiddle, 8);
    apart(ice.top, ice.line, 30);
    apart(ice.top, '#4f98cd', 30);
    apart(ice.top, '#12324f', 60);
    apart(ice.top, '#86b4d8', 20);
  }
});

test('the whale and the bands of both are freed with their level', () => {
  for (const name of NAMES) {
    const alive = new Set();
    for (let change = 0; change < 4; change += 1) {
      const level = SHAPES[change];
      const front = placeFor(name).front(level, planOf(level), 'high');
      for (const mesh of meshes(front.object)) {
        if (alive.has(mesh.geometry)) continue;
        alive.add(mesh.geometry);
        mesh.geometry.addEventListener('dispose', () => alive.delete(mesh.geometry));
      }
      freeScenery(front.object);
      assert.equal(alive.size, 0, `${name}: ${alive.size} geometries left`);
    }
  }
});
