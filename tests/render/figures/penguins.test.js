/** The penguins: what they cost, how they change from one pose to another, and calm motion. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPenguins, penguinSteps } from '../../../src/render/figures/index.js';
import { QUALITY } from '../../../src/render/engine/quality.js';
import { crewOf, furthest, HATS, HOWS, meshesOf, one, stand } from './drawn.js';

/** The penguins' share of a frame (docs/architecture.md section 5). */
const BUDGET = { high: { calls: 15, triangles: 70_000 }, balanced: { calls: 15, triangles: 35_000 }, saver: { calls: 15, triangles: 14_000 } };
const PRESETS = /** @type {(keyof typeof BUDGET)[]} */ (['high', 'balanced', 'saver']);
/** 19 penguins: every hat there is, as in a full level. */
const FULL = Array.from({ length: 19 }, (_, i) => HATS[i % HATS.length]);

/** Calls and triangles of a frame, with the shadow and the ink pass where the quality has them. */
function cost(hats, preset) {
  const penguins = createPenguins(crewOf(hats), { preset });
  let calls = 0;
  let triangles = 0;
  for (const mesh of meshesOf(penguins)) {
    const own = mesh.geometry.index ? mesh.geometry.index.count / 3 : mesh.geometry.attributes.position.count / 3;
    let passes = 1;
    // The engine keeps the line round the figures at every quality (`fresh`).
    if (mesh.userData.ink) passes = 1;
    else if (mesh.castShadow && QUALITY[preset].shadows) passes = 2;
    calls += passes;
    triangles += own * passes;
  }
  penguins.dispose();
  return { calls, triangles };
}

test('19 penguins stay in their share of a frame in all three qualities', (t) => {
  for (const preset of PRESETS) {
    const full = cost(FULL, preset);
    t.diagnostic(`${preset}: ${full.calls} calls, ${full.triangles} triangles`);
    assert.ok(full.calls <= BUDGET[preset].calls, `${preset}: ${full.calls} calls`);
    assert.ok(full.triangles <= BUDGET[preset].triangles, `${preset}: ${full.triangles} triangles`);
    // A level may have nothing but the dearest hat.
    for (const hat of HATS) {
      const all = cost(Array(19).fill(hat), preset);
      assert.ok(all.triangles <= BUDGET[preset].triangles, `${preset}, 19 times ${hat}: ${all.triangles} triangles`);
    }
  }
});

test('the shapes are made ahead in small steps: the body, then each hat', () => {
  for (const preset of PRESETS) assert.equal(penguinSteps(preset).length, HATS.length + 1);
  for (const step of penguinSteps('balanced')) step();
});

/** Poses of 19 penguins that change every frame. */
const moving = (i, frame) => ({
  x: (i % 5) + frame * 0.001, y: 0, z: Math.floor(i / 5), turn: frame * 0.02,
  how: HOWS[(i + Math.floor(frame / 30)) % HOWS.length], k: (frame % 40) / 40, tilt: /** @type {[number, number]} */ ([0.4, 0]),
});

test('placing all of them makes no new geometry', () => {
  const penguins = createPenguins(crewOf(FULL));
  const before = meshesOf(penguins).map((mesh) => [mesh.geometry, mesh.geometry.attributes.position, mesh.geometry.attributes.position.version]);
  for (let frame = 0; frame < 90; frame += 1) {
    for (let i = 0; i < 19; i += 1) penguins.set(i, moving(i, frame));
    penguins.update(1 / 60, false);
  }
  meshesOf(penguins).forEach((mesh, n) => {
    assert.deepEqual([mesh.geometry, mesh.geometry.attributes.position, mesh.geometry.attributes.position.version], before[n]);
  });
});

test('placing all of them takes under 1 ms', { skip: !!process.env.CI }, (t) => {
  const penguins = createPenguins(crewOf(FULL));
  const times = [];
  for (let frame = 0; frame < 300; frame += 1) {
    const poses = FULL.map((_, i) => moving(i, frame));
    const from = performance.now();
    for (let i = 0; i < 19; i += 1) penguins.set(i, poses[i]);
    penguins.update(1 / 60, false);
    times.push(performance.now() - from);
  }
  times.sort((a, b) => a - b);
  const median = times[150];
  t.diagnostic(`median ${median.toFixed(3)} ms`);
  assert.ok(median < 1, `${median.toFixed(3)} ms`);
});

const run = (penguins, pose, seconds, calm = false, each = () => {}) => {
  for (let i = 0; i < seconds * 60; i += 1) {
    penguins.set(0, pose);
    penguins.update(1 / 60, calm);
    each();
  }
};

/** Where in its `k` each `how` is entered and left. */
const AT = { stand: [0], held: [0, 1], belly: [0, 0.5, 1], dive: [0, 0.6, 1], swim: [0], leap: [0, 0.5, 1] };
/** A flipper tip that strokes at full speed goes this far in one frame. */
const FRAME = 0.05;

test('a pose goes into any other without a jump', (t) => {
  let worst = 0;
  for (const from of HOWS) {
    for (const to of HOWS.filter((how) => how !== from)) {
      for (const k of AT[to]) {
        const { penguins, vertices } = one('top', 'saver');
        const a = stand({ how: from, k: AT[from].at(-1) });
        run(penguins, a, 0.5);
        let before = vertices();
        run(penguins, stand({ how: to, k }), 0.3, false, () => {
          const after = vertices();
          const moved = furthest(before, after);
          worst = Math.max(worst, moved);
          assert.ok(moved < FRAME * 2, `${from} to ${to} at ${k}: ${moved.toFixed(3)} in one frame`);
          before = after;
        });
      }
    }
  }
  t.diagnostic(`furthest in one frame: ${worst.toFixed(3)}`);
});

test('within a pose nothing jumps as k goes on', (t) => {
  let worst = 0;
  for (const how of HOWS) {
    const { penguins, vertices } = one('party', 'saver');
    penguins.set(0, stand({ how }));
    let before = vertices();
    // A second from 0 to 1: quicker than any of these happens.
    for (let i = 1; i <= 60; i += 1) {
      penguins.set(0, stand({ how, k: i / 60 }));
      penguins.update(1 / 60, false);
      const after = vertices();
      const moved = furthest(before, after);
      worst = Math.max(worst, moved);
      assert.ok(moved < FRAME * 2, `${how} at ${(i / 60).toFixed(2)}: ${moved.toFixed(3)} in one frame`);
      before = after;
    }
  }
  t.diagnostic(`furthest in one frame: ${worst.toFixed(3)}`);
});

/** How far anything gets from where it was, over ten seconds. */
function range(how, k, calm) {
  const { penguins, vertices } = one('bobble', 'saver');
  const pose = stand({ how, k });
  run(penguins, pose, 0.5, calm);
  const first = vertices();
  let most = 0;
  let frame = 0;
  run(penguins, pose, 10, calm, () => {
    frame += 1;
    if (frame % 6 === 0) most = Math.max(most, furthest(first, vertices()));
  });
  return most;
}

test('a standing penguin does things by itself; in calm motion only a breath is left', () => {
  assert.ok(range('stand', 0, false) > 0.08);
  const breath = range('stand', 0, true);
  assert.ok(breath > 0.003 && breath < 0.025, `breathes ${breath.toFixed(3)}`);
  for (const how of /** @type {const} */ (['held', 'belly', 'dive', 'leap'])) {
    assert.ok(range(how, 0.5, true) < 0.001, `${how} holds still`);
  }
  // Under way in the water the flippers still beat, softly: no statue that slides.
  const calm = range('swim', 0, true);
  assert.ok(calm > 0.01 && calm < range('swim', 0, false) * 0.35, `swims on ${calm.toFixed(3)}`);
});

test('nobody is seen before it has a place, and only penguins are drawn here', () => {
  const penguins = createPenguins([...crewOf(['bobble']), { kind: 'basket', at: 1 }]);
  const [mesh] = meshesOf(penguins);
  assert.ok(mesh.skeleton.bones[0].scale.x === 0);
  penguins.set(0, stand());
  assert.ok(mesh.skeleton.bones[0].scale.x === 1);
  penguins.set(1, stand({ x: 1 }));
  penguins.set(7, stand());
  penguins.dispose();
  assert.equal(penguins.object.children[0].children.length, 0);
});
