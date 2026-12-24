/**
 * @file The coast of the start screen: every place of the journey has one of its
 * own shape, all of it has a colour, no ice stands where a penguin swims past,
 * and it is made once. Counted from the shapes, without a renderer.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3 } from 'three';
import { createPenguins } from '../../../src/render/figures/index.js';
import { COASTS, paintCoast } from '../../../src/render/stage/coast.js';
import { HORIZON, WATER } from '../../../src/render/stage/layout.js';
import { createScenery, SEAS } from '../../../src/render/stage/scenery.js';
import { DEPTHS, swimming } from '../../../src/render/stage/traffic.js';
import { PARTS } from '../../../src/shared/campaign.js';

const PLACES = [...new Set(PARTS)];
const corners = (geometry) => {
  const at = geometry.attributes.position;
  return Array.from({ length: at.count }, (_, i) => [at.getX(i), at.getY(i), at.getZ(i)]);
};

test('every place of the journey has a coast, and no corner of it is without a colour', () => {
  for (const place of PLACES) {
    assert.ok(COASTS[place] && SEAS[place], place);
    const { land, ice, soft, clouds } = paintCoast(place, SEAS[place]);
    for (const [geometry, colour, size] of [[land, 'color', 3], [ice, 'color', 3], [soft, 'tone', 4], ...(clouds ? [[clouds, 'tone', 4]] : [])]) {
      const { position, [colour]: painted } = geometry.attributes;
      assert.equal(painted.count, position.count, place);
      assert.equal(painted.itemSize, size, place);
      for (const value of painted.array) assert.ok(value >= 0 && value <= 1.2, `${place} colour ${value}`);
      for (const value of position.array) assert.ok(Number.isFinite(value), `${place} position`);
    }
    assert.equal(ice.attributes.bob.count, ice.attributes.position.count, place);
  }
});

/** How high the land at the horizon reaches, every half unit across the screen. */
function skyline(place) {
  const high = Array(16).fill(0);
  const { land } = paintCoast(place, SEAS[place]);
  const at = land.attributes.position;
  // Triangle by triangle: its height counts everywhere between its sides.
  for (let i = 0; i < at.count; i += 3) {
    if (at.getZ(i) > HORIZON) continue;
    const xs = [0, 1, 2].map((k) => at.getX(i + k));
    const top = Math.max(at.getY(i), at.getY(i + 1), at.getY(i + 2)) - WATER;
    for (let n = 0; n < high.length; n += 1) {
      const x = -2.2 + n * 0.5;
      if (x >= Math.min(...xs) && x <= Math.max(...xs)) high[n] = Math.max(high[n], top);
    }
  }
  return high;
}

test('the places differ in shape, not only in colour', () => {
  const lines = PLACES.map((place) => [place, skyline(place)]);
  lines.forEach(([a, one], i) => {
    for (const [b, other] of lines.slice(i + 1)) {
      const apart = one.reduce((sum, h, n) => sum + Math.abs(h - other[n]), 0) / one.length;
      assert.ok(apart > 0.1, `${a} and ${b}: ${apart.toFixed(2)}`);
    }
  });
});

test('no ice of a coast stands where a penguin swims past', () => {
  // Half of how broad a penguin is, lying on the water as it passes.
  const figure = createPenguins([{ kind: 'penguin', hat: 'top', at: 0 }], { preset: 'balanced' });
  figure.set(0, swimming(0, 1));
  figure.object.updateMatrixWorld(true);
  const box = new Box3().setFromObject(figure.object);
  const half = (box.max.z - box.min.z) / 2;
  figure.dispose();
  assert.ok(half > 0.2 && half < 0.6, `half a penguin is ${half}`);
  for (const place of PLACES) {
    const { land, ice } = paintCoast(place, SEAS[place]);
    for (const { z, size } of Object.values(DEPTHS)) {
      // What lies flat on the water is paint; anything higher can be swum into.
      const inside = [...corners(land), ...corners(ice)].filter(([, y, at]) => y > WATER + 0.02 && Math.abs(at - z) < half * size);
      assert.deepEqual(inside.slice(0, 3), [], `${place}, lane at ${z}`);
    }
  }
});

test('what is in the picture behind Pip does not move, and no penguin passes behind what is', () => {
  const farthest = Math.min(...Object.values(DEPTHS).map(({ z }) => z));
  for (const place of PLACES) {
    const { land, soft } = paintCoast(place, SEAS[place]);
    const { bob } = land.attributes;
    for (let i = 0; i < bob.count; i += 1) assert.equal(bob.getY(i), 0, `${place} bobs`);
    for (let i = 0; i < soft.attributes.drift.count; i += 1) assert.equal(soft.attributes.drift.getY(i), 0, `${place} drifts`);
    for (const [, y, z] of corners(land)) assert.ok(y <= WATER + 0.02 || z < farthest, `${place} at ${z}`);
  }
});

test('the sea hides nothing from the picture, so no ice of Pip or the coast goes deep', () => {
  const scenery = createScenery();
  for (const place of PLACES) {
    scenery.look(place);
    const low = Math.min(...corners(scenery.group.getObjectByName('floes').geometry).map(([, y]) => y));
    assert.ok(low > WATER - 0.05, `${place}: ${low}`);
  }
  const floe = new Box3().setFromObject(scenery.floe);
  assert.ok(floe.min.y > WATER - 0.05 && floe.min.y < WATER, `Pip's floe reaches ${floe.min.y}`);
  scenery.dispose();
});

test('the coast of a place is made once, and lies still in calm motion', () => {
  const scenery = createScenery();
  const coast = scenery.group.getObjectByName('coast');
  const soft = scenery.group.getObjectByName('soft');
  scenery.look('slide');
  const made = [coast.geometry, soft.geometry];
  scenery.look('bay');
  assert.notEqual(coast.geometry, made[0]);
  scenery.look('slide');
  assert.deepEqual([coast.geometry, soft.geometry], made);
  scenery.update(1, false);
  assert.equal(soft.material.uniforms.uTime.value, 1);
  scenery.update(1, true);
  assert.equal(soft.material.uniforms.uTime.value, 0);
  assert.equal(scenery.floe.position.y, 0);
  scenery.dispose();
});
