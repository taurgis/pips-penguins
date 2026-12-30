/**
 * The snow slide and the ice grotto: within budget, out of the swimmers' way, nothing near a figure,
 * no hole under a floe that leans, penguins on the hill that take turns and never jump, rest in calm
 * motion, and freed again.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Color, Matrix4, Vector3 } from 'three';
import { EXAMPLES, LEVELS } from '../../../docs/reference/rules/levels.mjs';
import drafts from '../../../docs/reference/level-variety/data/levels200.json' with { type: 'json' };
import { plainMaterial, sceneInk } from '../../../src/render/engine/materials.js';
import { FAR, KEEL, WOBBLE } from '../../../src/render/places/anchors.js';
import { ICE as CRYSTAL_ICE } from '../../../src/render/places/crystal.js';
import { freeScenery, placeFor } from '../../../src/render/places/index.js';
import { DRIFT, driftMaterial } from '../../../src/render/places/kit.js';
import { ICE as SLIDE_ICE } from '../../../src/render/places/slide.js';
import {
  hillSpots, riderAt, RIDERS, ROUND_S,
} from '../../../src/render/places/slide-hill.js';
import { now, sway, tick } from '../../../src/render/water/clock.js';
import { leanOf, planOf, spotAt } from '../../../src/shared/floe.js';
import { createLane } from '../../../src/shared/lane.js';
import { casesOf } from 'pips-engine/testing/part.mjs';

const NAMES = ['slide', 'crystal'];
const PRESETS = ['high', 'balanced', 'saver'];

const FULLEST = {
  id: 999, place: 'floe', floes: 2, pip: 'left', plan: [],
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

const triangles = (mesh) => ((mesh.geometry.index ?? mesh.geometry.attributes.position).count / 3) * (mesh.isInstancedMesh ? mesh.count : 1);

/** The corners of a mesh in the world, of every copy of it that shows. */
function corners(mesh) {
  const at = mesh.geometry.attributes.position;
  const copies = mesh.isInstancedMesh
    ? Array.from({ length: mesh.count }, (_, n) => {
      const matrix = new Matrix4();
      mesh.getMatrixAt(n, matrix);
      return matrix;
    }).filter((matrix) => matrix.getMaxScaleOnAxis() > 1e-3)
    : [new Matrix4()];
  return copies.flatMap((copy) => Array.from({ length: at.count }, (_, i) => (
    new Vector3().fromBufferAttribute(at, i).applyMatrix4(copy).applyMatrix4(mesh.matrixWorld))));
}

const named = (object, name) => object.children.filter((child) => child.name === name);
/** What a front holds besides its floes, their foam and Pip's floes. */
const scenery = (front) => front.object.children.filter((child) => !['floe', 'foam', 'pip floe'].includes(child.name));

/** Draws once, as far as what moves cares (the kit's own hook on the ice wants a real scene). */
const draw = (front, camera) => meshes(front.object).filter((mesh) => mesh.name === 'hill' || mesh.name === 'drops')
  .forEach((mesh) => mesh.onBeforeRender(null, null, camera));

/** docs/architecture.md section 5, as in places.test.js: High, Balanced, Battery saver. */
const PLACE = { calls: [14, 10, 7], triangles: [45_000, 22_500, 9_000] };
const FLOES = { calls: [6, 4, 3], triangles: [8_000, 4_000, 1_600] };
const PIP = { calls: [2, 1, 1], triangles: [2_900, 1_450, 740] };

test('slide and grotto keep to the budgets with every shape of floe', () => {
  for (const name of NAMES) {
    for (const [at, preset] of PRESETS.entries()) {
      const place = placeFor(name);
      const far = place.build(preset);
      for (const level of SHAPES) {
        const front = place.front(level, planOf(level), preset);
        const shares = [
          [PLACE, [far, ...scenery(front)]],
          [FLOES, front.floes.flatMap((floe) => named(floe, 'ice'))],
          [PIP, named(front.object, 'pip floe')],
        ];
        for (const [budget, objects] of shares) {
          const drawn = objects.flatMap(meshes).filter((mesh) => mesh.material !== sceneInk || preset === 'high');
          const count = drawn.reduce((sum, mesh) => sum + triangles(mesh), 0);
          assert.ok(drawn.length <= budget.calls[at], `${name}, ${preset}, level ${level.id}: ${drawn.length} calls`);
          assert.ok(count <= budget.triangles[at], `${name}, ${preset}, level ${level.id}: ${count} triangles`);
        }
        freeScenery(front.object);
      }
      freeScenery(far);
    }
  }
});

test('the ice stays inside its plan, lies under every spot and keeps what is on it away from the figures', () => {
  for (const name of NAMES) {
    for (const level of SHAPES) {
      const plan = planOf(level);
      const front = placeFor(name).front(level, plan, 'high');
      const floor = level.floor?.join('') ?? '';
      const tops = [];
      for (const [n, floe] of front.floes.entries()) {
        const { middle, half } = plan.floes[n];
        const [ice] = named(floe, 'ice');
        ice.updateWorldMatrix(true, false);
        const points = corners(ice);
        for (const { x, y, z } of points) {
          assert.ok(Math.abs(x - middle) <= half + WOBBLE + (y > 0.02 ? 0.1 : 0) + 1e-6, `${name}, level ${level.id}: x ${x}`);
          assert.ok(Math.abs(z) <= plan.half[1] + WOBBLE + (y > 0.02 ? 0.1 : 0) + 1e-6, `${name}, level ${level.id}: z ${z}`);
          if (y <= 0.05) continue;
          for (let spot = 0; spot < level.rows[0].length * level.rows.length; spot += 1) {
            if (floor[spot] === 'x') continue;
            const [sx, sz] = spotAt(level, spot);
            assert.ok(Math.hypot(sx - x, sz - z) > 0.33, `${name}, level ${level.id}, spot ${spot}: ${x} ${z}`);
          }
        }
        const { index } = ice.geometry;
        for (let i = 0; i < index.count; i += 3) {
          const triangle = [0, 1, 2].map((k) => points[index.getX(i + k)]);
          if (triangle.every((point) => Math.abs(point.y) < 1e-6)) tops.push(triangle);
        }
      }
      const covered = (x, z) => tops.some(([a, b, c]) => {
        const side = (p, q) => (q.x - p.x) * (z - p.z) - (q.z - p.z) * (x - p.x);
        const signs = [side(a, b), side(b, c), side(c, a)];
        return signs.every((s) => s >= 0) || signs.every((s) => s <= 0);
      });
      for (let spot = 0; spot < level.rows[0].length * level.rows.length; spot += 1) {
        const [sx, sz] = spotAt(level, spot);
        assert.equal(covered(sx, sz), floor[spot] !== 'x', `${name}, level ${level.id}, spot ${spot}`);
      }
      freeScenery(front.object);
    }
  }
});

test('a floe that leans any way keeps its foot under the sea', () => {
  for (const name of NAMES) {
    for (const level of SIZES) {
      const plan = planOf(level);
      const front = placeFor(name).front(level, plan, 'balanced');
      for (const tip of ['left', 'right', 'back', 'front']) {
        for (const floe of front.floes) {
          const { x, z } = leanOf(tip);
          floe.rotation.set(x, 0, z);
        }
        for (const mesh of front.floes.flatMap((floe) => named(floe, 'ice'))) {
          const foot = mesh.geometry.attributes.position;
          mesh.updateWorldMatrix(true, false);
          const above = corners(mesh).filter((point, i) => foot.getY(i) < -KEEL + 0.01 && point.y >= plan.water - 0.05);
          assert.equal(above.length, 0, `${name}, level ${level.id}, ${tip}`);
        }
      }
      freeScenery(front.object);
    }
  }
});

test('nothing of slide or grotto comes into the lane of the swimmers, wherever it stands or moves', () => {
  for (const name of NAMES) {
    const place = placeFor(name);
    const far = place.build('high');
    for (const level of casesOf(import.meta.url, SIZES, 8)) {
      const plan = planOf(level);
      const lane = createLane(plan);
      const way = [];
      for (let n = 0; n < lane.places; n += 1) for (let t = 0; t < 8; t += 0.25) way.push(lane.at(n, t));
      const front = place.front(level, plan, 'high');
      const clear = (object, moment) => {
        for (const mesh of meshes(object).filter((entry) => !entry.userData.ink)) {
          const room = 0.5 + (mesh.material === driftMaterial ? DRIFT : 0);
          const near = corners(mesh).filter(({ x, y, z }) => y > plan.water + 0.02
            && way.some((at) => Math.hypot(at.x - x, at.z - z) < room));
          assert.equal(near.length, 0, `${name}, level ${level.id}, ${mesh.name} ${moment}: ${JSON.stringify(near[0])}`);
        }
      };
      clear(far, 'far');
      for (const object of scenery(front)) clear(object, 'at the start');
      const [hill] = named(front.object, 'slide hill');
      if (hill) {
        for (const spot of hillSpots(plan)) {
          hill.position.set(spot.x, spot.y, spot.z);
          hill.scale.setScalar(spot.size);
          hill.rotation.y = spot.turn;
          for (let t = 0; t < ROUND_S / RIDERS; t += 0.5) {
            named(hill, 'slider').forEach((mesh, n) => {
              const pose = riderAt(t + (n * ROUND_S) / RIDERS);
              mesh.position.set(pose.x, pose.y, pose.z);
              mesh.rotation.set(pose.pitch, pose.yaw, pose.roll);
            });
            clear(hill, `at ${t} s`);
          }
        }
      }
      freeScenery(front.object);
    }
    freeScenery(far);
  }
});

test('what stays from level to level is far enough off', () => {
  for (const name of NAMES) {
    const far = placeFor(name).build('high');
    const near = meshes(far).flatMap(corners)
      .filter(({ x, z }) => Math.abs(x) < FAR.x - 1.5 && z > FAR.back + 0.5 && z < FAR.front - 0.5);
    assert.equal(near.length, 0, `${name}, such as ${JSON.stringify(near[0])}`);
    freeScenery(far);
  }
});

test('the penguins on the hill take turns: one slides at a time, and none ever jumps', () => {
  const lying = (t) => riderAt(t).pitch > 0.8;
  let slid = 0;
  for (let t = 0; t < ROUND_S; t += 0.05) {
    const flat = [...Array(RIDERS).keys()].filter((n) => lying(t + (n * ROUND_S) / RIDERS));
    assert.ok(flat.length <= 1, `${flat.length} on their bellies at ${t}`);
    slid += flat.length;
  }
  assert.ok(slid > 0);
  let before = { ...riderAt(0) };
  for (let t = 0.02; t <= ROUND_S + 0.1; t += 0.02) {
    const at = { ...riderAt(t) };
    const step = Math.hypot(at.x - before.x, at.y - before.y, at.z - before.z);
    assert.ok(step < 0.05, `a step of ${step} at ${t}`);
    for (const key of ['yaw', 'pitch', 'roll']) {
      const turn = at[key] - before[key];
      const off = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
      assert.ok(off < 0.25, `${key} turns ${off} at ${t}`);
    }
    before = at;
  }
});

test('in calm motion the hill rests, no drop falls and no glint flashes', () => {
  const camera = {
    projectionMatrix: new Matrix4(), matrixWorldInverse: new Matrix4(), position: new Vector3(0, 10, 10),
  };
  const level = LEVELS[0];
  const snapshot = (front) => meshes(front.object).filter((mesh) => ['slider', 'drops', 'rings', 'glints'].includes(mesh.name))
    .flatMap((mesh) => (mesh.isInstancedMesh ? [...mesh.instanceMatrix.array] : [...mesh.matrixWorld.elements]));
  for (const name of NAMES) {
    const front = placeFor(name).front(level, planOf(level), 'high');
    const run = (calm) => {
      tick(0.7, calm);
      draw(front, camera);
      return snapshot(front);
    };
    run(false);
    assert.notDeepEqual(run(false), run(false), `${name} moves`);
    run(true);
    assert.deepEqual(run(true), run(true), `${name} rests`);
    assert.ok(meshes(front.object).filter((mesh) => mesh.name === 'drops')
      .every((mesh) => corners(mesh).length === 0), 'no drop in the air');
    freeScenery(front.object);
  }
  assert.ok(now.value > 0 && sway.value > 0);
});

test('the marks on the ice of both places can be told apart without colour', () => {
  const lightness = (colour) => {
    const { r, g, b } = new Color(colour);
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
  };
  const apart = (a, b, least) => assert.ok(Math.abs(lightness(a) - lightness(b)) >= least, `${a} and ${b}`);
  for (const ice of [SLIDE_ICE, CRYSTAL_ICE]) {
    apart(ice.top, ice.middle, 15);
    apart(ice.top, ice.spot, 8);
    apart(ice.middle, ice.spotMiddle, 8);
    apart(ice.top, ice.line, 30);
    apart(ice.top, '#4f98cd', 30);
    apart(ice.top, '#12324f', 60);
    apart(ice.top, '#86b4d8', 20);
  }
});

test('both places are freed with their levels, and the shared materials stay', () => {
  const alive = new Set();
  let lost = 0;
  const count = () => { lost += 1; };
  for (const material of [plainMaterial, sceneInk]) material.addEventListener('dispose', count);
  for (let change = 0; change < 10; change += 1) {
    const place = placeFor(NAMES[change % 2]);
    const level = SHAPES[change];
    const far = place.build('high');
    const front = place.front(level, planOf(level), 'high');
    for (const mesh of [far, front.object].flatMap(meshes)) {
      if (alive.has(mesh.geometry)) continue;
      alive.add(mesh.geometry);
      mesh.geometry.addEventListener('dispose', () => alive.delete(mesh.geometry));
    }
    freeScenery(far);
    freeScenery(front.object);
    assert.equal(alive.size, 0, `${alive.size} geometries left after change ${change}`);
  }
  assert.equal(lost, 0);
  for (const material of [plainMaterial, sceneInk]) material.removeEventListener('dispose', count);
});
