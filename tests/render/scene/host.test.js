import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { createHost } from '../../../src/render/scene/host.js';
import { HOLD_TURN } from '../../../src/render/swim/stage.js';

/** A host on a floe that he holds. */
function holding() {
  const parent = new Group();
  const prop = new Group();
  prop.userData.holds = { lift: 0, shoves: 0 };
  parent.add(prop);
  const host = createHost(parent);
  host.ready('saver');
  host.sit([-2, 3]);
  const run = (seconds) => {
    for (let i = 0; i < seconds * 30; i++) host.update(1 / 30);
  };
  run(0.5);
  return { host, run };
}

test('he turns round to cheer for the child, without hopping on and on, and takes hold again', () => {
  const { host, run } = holding();
  assert.ok(Math.abs(host.object.rotation.y - HOLD_TURN) < 0.01, 'turned to the floe');
  host.mood('cheer');
  run(1);
  assert.ok(Math.abs(host.object.rotation.y) < 0.01, 'turned to the child');
  for (let i = 0; i < 20; i++) {
    run(1 / 30);
    assert.equal(host.object.position.y, 0, 'no more hops of the host once he has turned');
  }
  run(4);
  assert.ok(Math.abs(host.object.rotation.y - HOLD_TURN) < 0.01, 'back at the floe');
  host.dispose();
});

test('after a leap to the other floe he is turned to that floe', () => {
  const { host, run } = holding();
  host.walk([2, 3]);
  run(1.5);
  assert.ok(Math.abs(host.object.rotation.y + HOLD_TURN) < 0.01);
  host.dispose();
});
