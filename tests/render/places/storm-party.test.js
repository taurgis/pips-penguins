/** The snowstorm and the penguin party keep to what every place keeps to, and what moves on them too. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Color, Vector3 } from 'three';
import { EXAMPLES, LEVELS } from '../../../docs/reference/rules/levels.mjs';
import drafts from '../../../docs/reference/level-variety/data/levels200.json' with { type: 'json' };
import { sceneInk } from '../../../src/render/engine/materials.js';
import { createPip } from '../../../src/render/pip/Pip.js';
import { KEEL, WOBBLE } from '../../../src/render/places/anchors.js';
import { freeScenery, keepOut } from '../../../src/render/places/kit.js';
import { placeFor } from '../../../src/render/places/index.js';
import {
  alongRim, DRIFT, MOVE, stirMaterial,
} from '../../../src/render/places/moving.js';
import { ICE as PARTY_ICE } from '../../../src/render/places/party.js';
import { ICE as STORM_ICE } from '../../../src/render/places/storm.js';
import { leanOf, planOf, spotAt } from '../../../src/shared/floe.js';
import { createLane } from '../../../src/shared/lane.js';

const NAMES = /** @type {const} */ (['storm', 'party']);
const PRESETS = /** @type {const} */ (['high', 'balanced', 'saver']);

/** A full floe with everything on it, and two of them. */
const FULLEST = {
  id: 999, place: 'storm', floes: 2, pip: 'left', plan: [],
  rows: ['......', '......', '......', '......', '......'],
  floor: ['x.#~ox', '.#~o..', '..#...', '.o~#..', 'x.o~#x'],
};
const SHAPES = [...new Map([...LEVELS, ...EXAMPLES, ...drafts, FULLEST].map((level) => (
  [`${level.rows[0].length}x${level.rows.length} ${level.floor?.join('') ?? ''} ${level.floes ?? ''} ${level.pip ?? ''}`, level]
))).values()];
const SIZES = [...new Map(SHAPES.map((level) => (
  [`${level.rows[0].length}x${level.rows.length} ${level.floes ?? ''} ${level.pip ?? ''}`, level]
))).values()];

/** As in places.test.js, from docs/architecture.md section 5. */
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

const points = (mesh) => {
  const at = mesh.geometry.attributes.position;
  return Array.from({ length: at.count }, (_, i) => new Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld));
};
const named = (object, name) => object.children.filter((child) => child.name === name);
const iceOf = (front) => front.floes.flatMap((floe) => named(floe, 'ice'));

/** The vertices of what floats, with how each one moves. */
function afloatIn(front) {
  const [mesh] = named(front.object, 'drift');
  mesh.updateWorldMatrix(true, false);
  const move = mesh.geometry.attributes.move;
  return points(mesh).map((at, i) => ({
    at, kind: move.getX(i), turn: move.getY(i), of: move.getW(i),
  }));
}

/** Whether a point lies over one of Pip's floes. */
const onSeat = (plan, at) => Object.values(plan.seats).some(([x, z]) => (
  Math.abs(at.x - x) <= plan.seat[0] + 0.03 && Math.abs(at.z - z) <= plan.seat[1] + 0.03));

test('the storm and the party keep to the budgets with every shape of floe, at every quality', () => {
  for (const name of NAMES) {
    const place = placeFor(name);
    for (const preset of PRESETS) {
      const scenery = place.build(preset);
      for (const level of SHAPES) {
        const front = place.front(level, planOf(level), preset);
        const at = PRESETS.indexOf(preset);
        const share = {
          place: [scenery, ...named(front.object, 'drift'), ...named(front.object, 'glow')],
          floes: iceOf(front),
          sea: named(front.object, 'foam'),
          pip: named(front.object, 'pip floe'),
        };
        for (const [part, objects] of Object.entries(share)) {
          const { calls, triangles } = cost(objects, preset);
          assert.ok(calls <= BUDGET[part].calls[at], `${name} ${part}, ${preset}, level ${level.id}: ${calls} calls`);
          assert.ok(triangles <= BUDGET[part].triangles[at], `${name} ${part}, ${preset}, level ${level.id}: ${triangles} triangles`);
        }
        freeScenery(front.object);
      }
      freeScenery(scenery);
    }
  }
});

test('with icicles and lamps the ice still reaches no further than the plan says', () => {
  for (const name of NAMES) {
    for (const level of SIZES) {
      const plan = planOf(level);
      const front = placeFor(name).front(level, plan, 'high');
      for (const [n, floe] of front.floes.entries()) {
        const { middle, half } = plan.floes[n];
        for (const { x, z } of meshes(floe).flatMap(points)) {
          assert.ok(Math.abs(x - middle) <= half + WOBBLE + 1e-3, `${name}, level ${level.id}: x ${x - middle} of ${half}`);
          assert.ok(Math.abs(z) <= plan.half[1] + WOBBLE + 1e-3, `${name}, level ${level.id}: z ${z}`);
        }
      }
      freeScenery(front.object);
    }
  }
});

test('the lamps and icicles hang all round each floe, under its top, and lean with it', () => {
  for (const name of NAMES) {
    for (const preset of PRESETS) {
      const front = placeFor(name).front(FULLEST, planOf(FULLEST), preset);
      for (const floe of front.floes) {
        const rim = alongRim(floe, 0.4);
        assert.ok(rim.length > 20, `${name} ${preset}: ${rim.length} places on the rim`);
        for (const [x, z, nx, nz] of rim) assert.ok(x * nx + z * nz > -0.6, 'the rim points away from the ice');
        const [ice] = named(floe, 'ice');
        assert.ok(ice.geometry.attributes.position.count > 0);
        for (const child of ice.children) assert.equal(child.geometry, ice.geometry, 'the ink follows');
      }
      freeScenery(front.object);
    }
  }
});

test('every spot that can be stood on has ice under it', () => {
  for (const name of NAMES) {
    for (const level of [EXAMPLES[0], FULLEST]) {
      const front = placeFor(name).front(level, planOf(level), 'high');
      const tops = iceOf(front).map((mesh) => {
        mesh.updateWorldMatrix(true, false);
        const at = points(mesh);
        const { index } = mesh.geometry;
        return Array.from({ length: index.count / 3 }, (_, i) => [0, 1, 2].map((k) => at[index.getX(i * 3 + k)]))
          .filter((triangle) => triangle.every((point) => Math.abs(point.y) < 1e-6));
      }).flat();
      const covered = (x, z) => tops.some(([a, b, c]) => {
        const side = (p, q) => (q.x - p.x) * (z - p.z) - (q.z - p.z) * (x - p.x);
        const signs = [side(a, b), side(b, c), side(c, a)];
        return signs.every((s) => s >= 0) || signs.every((s) => s <= 0);
      });
      const floor = level.floor?.join('') ?? '';
      for (let spot = 0; spot < level.rows[0].length * level.rows.length; spot += 1) {
        const [x, z] = spotAt(level, spot);
        // The middle of the spot and the round mark on it.
        const mark = floor[spot] === 'x' ? [[0, 0]] : [[0, 0], [0.34, 0], [-0.34, 0], [0, 0.37], [0, -0.37]];
        for (const [dx, dz] of mark) {
          assert.equal(covered(x + dx, z + dz), floor[spot] !== 'x', `${name}, level ${level.id}, spot ${spot}`);
        }
      }
      freeScenery(front.object);
    }
  }
});

test('a floe that leans keeps its foot under the sea', () => {
  for (const name of NAMES) {
    for (const level of SIZES) {
      const plan = planOf(level);
      const front = placeFor(name).front(level, plan, 'balanced');
      for (const tip of /** @type {const} */ (['left', 'right', 'back', 'front'])) {
        for (const floe of front.floes) {
          const { x, z } = leanOf(tip);
          floe.rotation.set(x, 0, z);
        }
        for (const mesh of iceOf(front)) {
          const foot = mesh.geometry.attributes.position;
          mesh.updateWorldMatrix(true, false);
          const above = points(mesh).filter((_, i) => foot.getY(i) < -KEEL + 0.01).filter(({ y }) => y >= plan.water - 0.05);
          assert.equal(above.length, 0, `${name}, level ${level.id}, ${tip}`);
        }
      }
      freeScenery(front.object);
    }
  }
});

test('nothing that floats comes into the lane of the swimmers', () => {
  for (const name of NAMES) {
    for (const level of SIZES) {
      const plan = planOf(level);
      const lane = createLane(plan);
      const way = [];
      for (let n = 0; n < lane.places; n += 1) for (let t = 0; t < 8; t += 0.25) way.push(lane.at(n, t));
      const front = placeFor(name).front(level, plan, 'high');
      // What is on Pip's floe is where no swimmer comes; flakes are in the air, and have their own test.
      const near = afloatIn(front).filter(({ at, kind }) => kind !== MOVE.fall && at.y > plan.water && !onSeat(plan, at)
        && way.some((w) => Math.hypot(w.x - at.x, w.z - at.z) < 0.5 + DRIFT));
      assert.equal(near.length, 0, `${name}, level ${level.id}: ${JSON.stringify(near[0])}`);
      freeScenery(front.object);
    }
  }
});

test('flakes fall behind the room of the swimmers and beside it, so never in front of a hat', () => {
  for (const level of SIZES) {
    const plan = planOf(level);
    const box = keepOut(plan);
    const front = placeFor('storm').front(level, plan, 'high');
    const flakes = afloatIn(front).filter(({ kind }) => kind === MOVE.fall);
    assert.ok(flakes.length > 500);
    for (const { at } of flakes) {
      // 0.12 is how far the wind takes a flake to each side.
      const behind = at.z < box.minZ - 0.05;
      const beside = (at.x < box.minX - 0.05 + 0.12 || at.x > box.maxX + 0.05 - 0.12) && at.z <= plan.half[1] + 0.06;
      assert.ok(behind || beside, `level ${level.id}: ${at.x}, ${at.z}`);
    }
    freeScenery(front.object);
  }
});

test('what stands on Pip’s floe stays on it and clear of Pip', () => {
  const pip = createPip({ preset: 'high' });
  pip.update(0.1);
  pip.group.updateWorldMatrix(true, true);
  // As he sits, not as his mesh was made: his bones put him there.
  const skin = meshes(pip.group).filter((mesh) => mesh.visible).flatMap((mesh) => {
    mesh.skeleton?.update();
    const count = mesh.geometry.attributes.position.count;
    return Array.from({ length: count }, (_, i) => mesh.getVertexPosition(i, new Vector3()).applyMatrix4(mesh.matrixWorld));
  });
  const reach = new Box3().setFromPoints(skin).expandByScalar(0.1);
  for (const name of NAMES) {
    for (const level of SIZES) {
      const plan = planOf(level);
      const front = placeFor(name).front(level, plan, 'high');
      const things = afloatIn(front).filter(({ at, kind }) => kind !== MOVE.fall && onSeat(plan, at));
      assert.ok(things.length > 0, `${name}: something on Pip's floe`);
      for (const [x, z] of Object.values(plan.seats)) {
        const close = things.map(({ at }) => new Vector3(at.x - x, at.y, at.z - z)).filter((at) => reach.containsPoint(at))
          .filter((at) => skin.some((point) => point.distanceToSquared(at) < 0.03 ** 2));
        assert.equal(close.length, 0, `${name}, level ${level.id}: ${JSON.stringify(close[0])}`);
      }
      freeScenery(front.object);
    }
  }
  pip.dispose();
});

test('seven friends look on, and each has a turn of its own', () => {
  const front = placeFor('party').front(LEVELS[0], planOf(LEVELS[0]), 'high');
  const acting = afloatIn(front).filter(({ kind }) => kind === MOVE.act || kind === MOVE.beat || kind === MOVE.hop);
  assert.deepEqual([...new Set(acting.map(({ turn }) => turn))].sort(), [0, 1, 2, 3, 4, 5, 6]);
  for (const { of } of acting) assert.equal(of, 7);
  freeScenery(front.object);
});

test('what moves does so on the clock that rests in calm motion, and nothing shines through', () => {
  const shader = {
    uniforms: {},
    vertexShader: '#include <common>\n#include <beginnormal_vertex>\n#include <begin_vertex>',
    fragmentShader: '#include <colorspace_fragment>',
  };
  stirMaterial.onBeforeCompile(/** @type {any} */ (shader), /** @type {any} */ (null));
  // What moves is scenery, so it takes the mist of the place too.
  assert.deepEqual(Object.keys(shader.uniforms), ['uSway', 'uMist', 'uMistBox', 'uMistFade']);
  assert.match(shader.vertexShader, /stirAngle\(\)/);
  for (const name of NAMES) {
    for (const preset of PRESETS) {
      const front = placeFor(name).front(FULLEST, planOf(FULLEST), preset);
      const through = meshes(front.object).filter((mesh) => mesh.material.transparent);
      assert.deepEqual(through.map((mesh) => mesh.name), preset === 'saver' ? [] : ['foam', 'glow']);
      freeScenery(front.object);
    }
  }
});

test('the ice of the storm and of the party reads without colour', () => {
  const lightness = (colour) => {
    const { r, g, b } = new Color(colour);
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
  };
  const apart = (a, b, least) => assert.ok(Math.abs(lightness(a) - lightness(b)) >= least, `${a} and ${b}`);
  for (const ice of [STORM_ICE, PARTY_ICE]) {
    apart(ice.top, ice.middle, 15);
    apart(ice.top, ice.spot, 8);
    apart(ice.middle, ice.spotMiddle, 8);
    apart(ice.top, ice.line, 30);
    apart(ice.top, '#4f98cd', 30);
    apart(ice.top, '#12324f', 60);
    apart(ice.top, '#86b4d8', 20);
  }
});

test('ten changes of level leave nothing behind, and the material that moves stays', () => {
  let lost = 0;
  stirMaterial.addEventListener('dispose', () => { lost += 1; });
  const alive = new Set();
  for (let change = 0; change < 10; change += 1) {
    const place = placeFor(NAMES[change % 2]);
    const level = SHAPES[change];
    const scenery = place.build('high');
    const front = place.front(level, planOf(level), 'high');
    for (const mesh of [scenery, front.object].flatMap(meshes)) {
      if (alive.has(mesh.geometry)) continue;
      alive.add(mesh.geometry);
      mesh.geometry.addEventListener('dispose', () => alive.delete(mesh.geometry));
    }
    freeScenery(scenery);
    freeScenery(front.object);
    assert.equal(alive.size, 0, `${alive.size} geometries left after change ${change}`);
  }
  assert.equal(lost, 0);
});

test('built in steps for the warm-up, both are the same as built at once', () => {
  for (const name of NAMES) {
    const place = placeFor(name);
    const shape = (object) => meshes(object).map((mesh) => `${mesh.name} ${mesh.geometry.attributes.position.count}`);
    for (const preset of PRESETS) {
      const atOnce = place.build(preset);
      for (const step of place.steps(preset)) step();
      const inSteps = place.build(preset);
      assert.deepEqual(shape(inSteps), shape(atOnce));
      for (const object of [atOnce, inSteps]) freeScenery(object);
    }
  }
});
