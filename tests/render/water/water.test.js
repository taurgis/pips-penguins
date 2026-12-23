/** The sea hides what is under it, shows rings and shadows, and stands still in calm motion. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { placeFor } from '../../../src/render/places/index.js';
import { sway } from '../../../src/render/water/clock.js';
import { createWater } from '../../../src/render/water/index.js';
import { RINGS, UNDER } from '../../../src/render/water/splashes.js';

const part = (water, name) => water.object.children.find((child) => child.name === name);

test('the sheet cannot be seen through, stands at the height of the sea and takes the colours of the place', () => {
  const water = createWater('balanced');
  water.look(placeFor('floe'), -0.35);
  const sheet = part(water, 'sheet');
  assert.equal(sheet.material.transparent, false);
  assert.equal(water.object.position.y, -0.35);
  assert.equal(sheet.material.uniforms.uDeep.value.getHex(), placeFor('floe').sea.deep);
  water.dispose();
});

test('the sea is three drawings at most, however much happens', () => {
  const water = createWater('high');
  for (let i = 0; i < RINGS * 2; i += 1) water.ring(i, 0, 1);
  water.under(Array.from({ length: UNDER + 5 }, (_, i) => ({ x: i, z: 0, turn: 0, k: 1 })));
  const drawn = water.object.children.filter((child) => child.visible);
  assert.equal(drawn.length, 3);
  assert.equal(part(water, 'rings').geometry.instanceCount, RINGS);
  assert.equal(part(water, 'under').geometry.instanceCount, UNDER);
  water.dispose();
});

test('a ring keeps the board busy while it spreads and is then gone', () => {
  const water = createWater('saver');
  assert.equal(water.busy, false);
  water.ring(1, 2, 1.3);
  assert.equal(water.busy, true);
  for (let i = 0; i < 12; i += 1) water.update(0.1);
  assert.equal(water.busy, false);
  assert.equal(part(water, 'rings').visible, false);
  water.dispose();
});

test('the shadows follow the list and go when nobody is under', () => {
  const water = createWater('balanced');
  const under = part(water, 'under');
  water.under([{ x: 1, z: 2, turn: 3, k: 0.5 }, { x: 4, z: 5, turn: 6, k: 1 }], 1);
  assert.equal(under.geometry.instanceCount, 1);
  assert.deepEqual([...under.geometry.attributes.spot.array.slice(0, 4)], [1, 2, 3, 0.5]);
  water.under([]);
  assert.equal(under.visible, false);
  water.dispose();
});

test('in calm motion nothing on the sea sways', () => {
  const water = createWater('balanced');
  water.update(0.5);
  const at = sway.value;
  water.update(0.5, true);
  assert.equal(sway.value, at);
  water.update(0.5, false);
  assert.ok(sway.value > at);
  water.dispose();
});
