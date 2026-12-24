/** The places keep to the budgets, stay out of the swimmers' way, lean without a hole and can be freed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Color, Scene, Vector3 } from 'three';
import { EXAMPLES, LEVELS } from '../../../docs/reference/rules/levels.mjs';
import drafts from '../../../docs/reference/level-variety/data/levels200.json' with { type: 'json' };
import { addLights } from '../../../src/render/engine/lights.js';
import { actorInk, plainMaterial, sceneInk } from '../../../src/render/engine/materials.js';
import { FAR, KEEL, WOBBLE } from '../../../src/render/places/anchors.js';
import { ICE } from '../../../src/render/places/floe.js';
import { glowMaterial, SHINE_LIFT } from '../../../src/render/places/icebergs.js';
import { DRIFT, driftMaterial } from '../../../src/render/places/kit.js';
import { freeScenery, placeFor } from '../../../src/render/places/index.js';
import { PARTS } from '../../../src/shared/campaign.js';
import { leanOf, planOf, spotAt } from '../../../src/shared/floe.js';
import { createLane } from '../../../src/shared/lane.js';

const NAMES = [...new Set(PARTS)];
const PRESETS = ['high', 'balanced', 'saver'];

/** One level of every size and shape that the references know, and a full one with everything on it. */
const FULLEST = {
  id: 999, place: 'floe', floes: 2, pip: 'left', plan: [],
  rows: ['......', '......', '......', '......', '......'],
  floor: ['x.#~ox', '.#~o..', '..#...', '.o~#..', 'x.o~#x'],
};
const SHAPES = [...new Map([...LEVELS, ...EXAMPLES, ...drafts, FULLEST].map((level) => (
  [`${level.rows[0].length}x${level.rows.length} ${level.floor?.join('') ?? ''} ${level.floes ?? ''} ${level.pip ?? ''}`, level]
))).values()];
/** One level of each size, for what only depends on that. */
const SIZES = [...new Map(SHAPES.map((level) => (
  [`${level.rows[0].length}x${level.rows.length} ${level.floes ?? ''} ${level.pip ?? ''}`, level]
))).values()];

/**
 * docs/architecture.md section 5: the calls and triangles of High, half of the triangles on
 * Balanced and a fifth on Battery saver. Pip's figure takes most of his own share (13,000 of
 * 16,000 on High, 2,450 of 3,200 on saver), so his small floes get what is left.
 */
const BUDGET = {
  place: { calls: [14, 10, 7], triangles: [45_000, 22_500, 9_000] },
  floes: { calls: [6, 4, 3], triangles: [8_000, 4_000, 1_600] },
  sea: { calls: [5, 4, 3], triangles: [5_000, 2_500, 1_000] },
  pip: { calls: [2, 1, 1], triangles: [2_900, 1_450, 740] },
};

function meshes(object) {
  const found = [];
  object.updateWorldMatrix(true, true);
  object.traverse((node) => {
    if (node.isMesh) found.push(node);
  });
  return found;
}

/** What the engine draws of it in one frame at a quality (render/engine/Engine.js). */
function cost(objects, preset) {
  let calls = 0;
  let triangles = 0;
  for (const mesh of objects.flatMap(meshes)) {
    if (mesh.material === sceneInk && preset !== 'high') continue;
    const passes = mesh.castShadow && preset !== 'saver' ? 2 : 1;
    calls += passes;
    triangles += ((mesh.geometry.index ?? mesh.geometry.attributes.position).count / 3) * passes;
  }
  return { calls, triangles };
}

/** The corners of a mesh, where they are in the world. */
function corners(mesh) {
  const at = mesh.geometry.attributes.position;
  return Array.from({ length: at.count }, (_, i) => new Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld));
}

const named = (object, name) => object.children.filter((child) => child.name === name);

/** The parts of a front, as the budgets count them. */
function share(scenery, front) {
  const floes = front.floes.flatMap((floe) => named(floe, 'ice'));
  return {
    place: [scenery, ...named(front.object, 'drift'), ...named(front.object, 'glow')],
    floes,
    sea: named(front.object, 'foam'),
    pip: named(front.object, 'pip floe'),
  };
}

test('every place keeps to the budgets with every shape of floe, at every quality', () => {
  for (const preset of PRESETS) {
    const place = placeFor('floe');
    const scenery = place.build(preset);
    for (const level of SHAPES) {
      const front = place.front(level, planOf(level), preset);
      const at = PRESETS.indexOf(preset);
      for (const [part, objects] of Object.entries(share(scenery, front))) {
        const { calls, triangles } = cost(objects, preset);
        assert.ok(calls <= BUDGET[part].calls[at], `${part}, ${preset}, level ${level.id}: ${calls} calls`);
        assert.ok(triangles <= BUDGET[part].triangles[at], `${part}, ${preset}, level ${level.id}: ${triangles} triangles`);
      }
      freeScenery(front.object);
    }
    freeScenery(scenery);
  }
});

test('the ice reaches no further than the plan says, but for its wavy edge', () => {
  for (const level of SHAPES) {
    const plan = planOf(level);
    const front = placeFor('floe').front(level, plan, 'balanced');
    for (const [n, floe] of front.floes.entries()) {
      const { middle, half } = plan.floes[n];
      for (const { x, z } of named(floe, 'ice').flatMap(meshes).flatMap(corners)) {
        assert.ok(Math.abs(x - middle) <= half + WOBBLE + 1e-6, `level ${level.id}: x ${x}`);
        assert.ok(Math.abs(z) <= plan.half[1] + WOBBLE + 1e-6, `level ${level.id}: z ${z}`);
      }
    }
    freeScenery(front.object);
  }
});

test('every spot that can be stood on has ice under it, and a bitten spot has none', () => {
  const level = EXAMPLES.find((entry) => entry.floor?.join('').includes('.')) ?? FULLEST;
  for (const entry of [level, FULLEST]) {
    const front = placeFor('floe').front(entry, planOf(entry), 'high');
    const tops = front.floes.flatMap((floe) => named(floe, 'ice')).map((mesh) => {
      mesh.updateWorldMatrix(true, false);
      const at = corners(mesh);
      const { index } = mesh.geometry;
      return Array.from({ length: index.count / 3 }, (_, i) => [0, 1, 2].map((k) => at[index.getX(i * 3 + k)]))
        .filter((triangle) => triangle.every((point) => Math.abs(point.y) < 1e-6));
    }).flat();
    const covered = (x, z) => tops.some(([a, b, c]) => {
      const side = (p, q) => (q.x - p.x) * (z - p.z) - (q.z - p.z) * (x - p.x);
      const signs = [side(a, b), side(b, c), side(c, a)];
      return signs.every((s) => s >= 0) || signs.every((s) => s <= 0);
    });
    const floor = entry.floor?.join('') ?? '';
    for (let spot = 0; spot < entry.rows[0].length * entry.rows.length; spot += 1) {
      assert.equal(covered(...spotAt(entry, spot)), floor[spot] !== 'x', `level ${entry.id}, spot ${spot}`);
    }
    freeScenery(front.object);
  }
});

test('a floe that leans any way keeps its foot under the sea, so that no gap opens', () => {
  for (const level of SIZES) {
    const plan = planOf(level);
    const front = placeFor('floe').front(level, plan, 'balanced');
    for (const tip of ['left', 'right', 'back', 'front']) {
      for (const floe of front.floes) {
        const { x, z } = leanOf(tip);
        floe.rotation.set(x, 0, z);
      }
      for (const mesh of front.floes.flatMap((floe) => named(floe, 'ice'))) {
        const foot = mesh.geometry.attributes.position;
        mesh.updateWorldMatrix(true, false);
        const above = corners(mesh).filter((_, i) => foot.getY(i) < -KEEL + 0.01).filter(({ y }) => y >= plan.water - 0.05);
        assert.equal(above.length, 0, `level ${level.id}, ${tip}`);
      }
    }
    freeScenery(front.object);
  }
});

test('nothing of a place stands in the lane of the swimmers', () => {
  const place = placeFor('floe');
  const scenery = place.build('high');
  for (const level of SIZES) {
    const plan = planOf(level);
    const lane = createLane(plan);
    const way = [];
    for (let n = 0; n < lane.places; n += 1) for (let t = 0; t < 8; t += 0.25) way.push(lane.at(n, t));
    const front = place.front(level, plan, 'high');
    const solid = [...meshes(scenery), ...named(front.object, 'drift')].filter((mesh) => !mesh.userData.ink);
    for (const mesh of solid) {
      mesh.updateWorldMatrix(true, false);
      // A drifting floe goes this far from where it was built; a swimmer is half a unit to each side.
      const room = 0.5 + (mesh.material === driftMaterial ? DRIFT : 0);
      const near = corners(mesh).filter(({ x, y, z }) => y > plan.water
        && way.some((at) => Math.hypot(at.x - x, at.z - z) < room));
      assert.equal(near.length, 0, `level ${level.id}, ${mesh.name}: ${JSON.stringify(near[0])}`);
    }
    freeScenery(front.object);
  }
  freeScenery(scenery);
});

test('what stays from level to level is far enough off for the largest floe', () => {
  const scenery = placeFor('floe').build('high');
  const near = meshes(scenery).flatMap(corners)
    .filter(({ x, z }) => Math.abs(x) < FAR.x - 1.5 && z > FAR.back + 0.5 && z < FAR.front - 0.5);
  assert.equal(near.length, 0, `such as ${JSON.stringify(near[0])}`);
  freeScenery(scenery);
});

test('nothing see-through but the light water round the ice, and on Battery saver not even that', () => {
  for (const preset of PRESETS) {
    const front = placeFor('floe').front(FULLEST, planOf(FULLEST), preset);
    const through = meshes(front.object).filter((mesh) => mesh.material.transparent);
    assert.deepEqual(through.map((mesh) => mesh.name), preset === 'saver' ? [] : ['foam', 'glow']);
    freeScenery(front.object);
  }
});

test('the light water lies flat on the sea and melts into it at its outer edge', () => {
  for (const name of NAMES) {
    const place = placeFor(name);
    const scenery = place.build('high');
    const front = place.front(FULLEST, planOf(FULLEST), 'high');
    const water = planOf(FULLEST).water;
    const glows = [...meshes(scenery), ...meshes(front.object)].filter((mesh) => mesh.name === 'glow');
    assert.ok(glows.length > 0, `${name}: no light water`);
    for (const mesh of glows) {
      // Flat, so that there is nothing to bump into: whatever stands up is in another drawing.
      for (const { y } of corners(mesh)) assert.ok(Math.abs(y - water - SHINE_LIFT) < 1e-6, `${name}: ${y - water}`);
      const tone = mesh.geometry.attributes.tone;
      const faint = Array.from({ length: tone.count }, (_, i) => tone.getW(i));
      assert.ok(faint.includes(0) && Math.max(...faint) <= 1, `${name}: it ends at nothing`);
    }
    freeScenery(front.object);
    freeScenery(scenery);
  }
});

test('the marks on the ice can be told apart without colour', () => {
  /** How light a colour is, 0 to 100, as an eye sees it. */
  const lightness = (colour) => {
    const { r, g, b } = new Color(colour);
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
  };
  const apart = (a, b, least) => assert.ok(Math.abs(lightness(a) - lightness(b)) >= least, `${a} and ${b}`);
  apart(ICE.top, ICE.middle, 15);
  apart(ICE.top, ICE.spot, 8);
  apart(ICE.middle, ICE.spotMiddle, 8);
  apart(ICE.top, ICE.line, 30);
});

test('a place puts its own light on the scene that draws it', () => {
  const scene = new Scene();
  const sun = addLights(scene, { shadows: true });
  const front = placeFor('floe').front(LEVELS[0], planOf(LEVELS[0]), 'high');
  front.floes[0].children[0].onBeforeRender(null, scene);
  assert.ok(sun.position.y > sun.position.z, 'the sun stands high, so that Pip throws no shadow on the floe');
  freeScenery(front.object);
});

test('each name has a place, with its own sea', () => {
  for (const name of NAMES) assert.equal(placeFor(name).name, name);
  assert.equal(new Set(NAMES.map((name) => placeFor(name).sea.deep)).size, NAMES.length);
  assert.equal(placeFor('bay'), placeFor('bay'));
});

test('everything is freed after ten changes of place, and the shared materials stay', () => {
  const alive = new Set();
  const shared = [plainMaterial, sceneInk, actorInk, driftMaterial, glowMaterial];
  let lost = 0;
  const count = () => { lost += 1; };
  for (const material of shared) material.addEventListener('dispose', count);
  for (let change = 0; change < 10; change += 1) {
    const place = placeFor(NAMES[change % NAMES.length]);
    const level = SHAPES[change];
    const scenery = place.build('high');
    const front = place.front(level, planOf(level), 'high');
    for (const mesh of [scenery, front.object].flatMap(meshes)) {
      if (alive.has(mesh.geometry)) continue;
      alive.add(mesh.geometry);
      mesh.geometry.addEventListener('dispose', () => alive.delete(mesh.geometry));
    }
    assert.ok(alive.size > 0);
    freeScenery(scenery);
    freeScenery(front.object);
    assert.equal(alive.size, 0, `${alive.size} geometries left after change ${change}`);
  }
  assert.equal(lost, 0);
  for (const material of shared) material.removeEventListener('dispose', count);
});

test('built in steps for the warm-up, a place is the same as built at once', () => {
  const place = placeFor('floe');
  const shape = (object) => meshes(object).map((mesh) => `${mesh.name} ${mesh.geometry.attributes.position.count}`);
  for (const preset of PRESETS) {
    const atOnce = place.build(preset);
    let steps = 0;
    for (const step of place.steps(preset)) {
      step();
      steps += 1;
    }
    assert.ok(steps >= 3, `${steps} steps`);
    const inSteps = place.build(preset);
    assert.deepEqual(shape(inSteps), shape(atOnce));
    for (const object of [atOnce, inSteps]) freeScenery(object);
  }
});
