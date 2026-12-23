/** The sea elephant stays inside its balls and its budget, whatever it does. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createElephant, YAWN_S } from '../../../src/render/figures/elephant.js';
import { elephantShape } from '../../../src/render/figures/elephant-shape.js';
import { ballsOf } from '../../../src/render/swim/body.js';
import { stand } from '../../../src/render/swim/pose.js';

const BALLS = ballsOf({ kind: 'elephant', at: 0 });
const vertex = new Vector3();

/** How far its furthest vertex is outside every ball, and its lowest point over the ice. */
function measure(elephant, pose, most) {
  elephant.object.updateMatrixWorld(true);
  const [mesh] = /** @type {any[]} */ (elephant.object.children);
  mesh.skeleton.update();
  const count = mesh.geometry.getAttribute('position').count;
  for (let i = 0; i < count; i += 1) {
    mesh.getVertexPosition(i, vertex).applyMatrix4(mesh.matrixWorld);
    const [x, y, z] = [vertex.x - pose.x, vertex.y - pose.y, vertex.z - pose.z];
    most.out = Math.max(most.out, Math.min(...BALLS.map(([bx, by, bz, r]) => Math.hypot(x - bx, y - by, z - bz) - r)));
    most.low = Math.min(most.low, y);
  }
}

/** Lying for a long while, looking about, yawning and crawling every way, one of two on a floe. */
function everything(preset, seed) {
  const elephant = createElephant({ preset, seed });
  const pose = stand({ x: seed % 2 ? 0.5 : -0.5, y: 0, z: 0 });
  const most = { out: 0, low: Infinity };
  const step = (dt, times) => {
    for (let n = 0; n < times; n += 1) {
      elephant.set(pose);
      elephant.update(dt, false);
      measure(elephant, pose, most);
    }
  };
  step(0.19, preset === 'high' ? 420 : 100);
  elephant.yawn();
  step(YAWN_S / 30, 32);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let n = 0; n < 45; n += 1) {
      pose.x += dx / 30;
      pose.z += dz / 30;
      step(1 / 30, 1);
    }
    step(1 / 30, 8);
  }
  for (let n = 0; n < 8; n += 1) {
    pose.look = [pose.x + Math.cos(n), pose.z + Math.sin(n)];
    step(1 / 30, 10);
  }
  elephant.dispose();
  return most;
}

for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
  test(`${preset}: nothing sticks out of its balls, and it lies on the ice, not in it`, (t) => {
    for (let seed = 0; seed < (preset === 'high' ? 3 : 2); seed += 1) {
      const { out, low } = everything(preset, seed);
      t.diagnostic(`out ${out.toFixed(3)}, lowest ${low.toFixed(3)}`);
      assert.ok(out <= 0.03, `out ${out.toFixed(3)}`);
      assert.ok(low >= -0.01, `lowest ${low.toFixed(3)}`);
    }
  });
}

test('it is cheap enough to share the budget of the ideas with a hole', () => {
  // with the ink line and, for the solid one, the shadow pass
  const cost = (preset) => {
    const { solid, line } = elephantShape(preset);
    const count = (g) => (g.index ? g.index.count : g.getAttribute('position').count) / 3;
    return preset === 'saver' ? count(solid) : count(solid) * 2 + count(line);
  };
  assert.ok(cost('high') <= 9000, `high ${cost('high')}`);
  assert.ok(cost('balanced') <= 5000, `balanced ${cost('balanced')}`);
  assert.ok(cost('saver') <= 1100, `saver ${cost('saver')}`);
});

test('in calm motion it only breathes: no yawn, no crawl, no look round', () => {
  const elephant = createElephant({ preset: 'balanced' });
  const pose = stand({ x: 0.5, y: 0, z: 0 });
  elephant.set(pose);
  elephant.update(0.1, true);
  const head = () => [elephant.bones.head.rotation.x, elephant.bones.head.rotation.y, elephant.bones.jaw.rotation.x, elephant.bones.hips.rotation.x, elephant.bones.root.rotation.y];
  const rest = head();
  for (let n = 0; n < 300; n += 1) {
    pose.x += 0.005;
    elephant.set(pose);
    elephant.update(0.1, true);
    head().forEach((angle, i) => assert.ok(Math.abs(angle - rest[i]) < 0.7, `bone ${i}`));
    assert.equal(elephant.busy, false);
  }
  elephant.dispose();
});
