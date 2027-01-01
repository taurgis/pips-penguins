/** The foam round Pip's floe and the snow behind him. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { isOld } from 'pips-engine/look/quality.js';
import { createScenery, SEAS } from '../../../src/render/stage/scenery.js';
import { SNOW } from '../../../src/render/stage/flurry.js';
import { FLOE, WATER } from '../../../src/render/stage/layout.js';

const part = (scenery, name) => /** @type {any} */ (scenery.group.getObjectByName(name));
const flakes = (scenery) => Array.from(part(scenery, 'snow').instanceMatrix.array);

test('the foam lies on the water along the edge of the floe', () => {
  const scenery = createScenery();
  const foam = part(scenery, 'foam');
  assert.ok(foam.position.y > WATER && foam.position.y < WATER + 0.05);
  const at = foam.geometry.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const far = Math.hypot(at.getX(i) / FLOE.x, at.getZ(i) / FLOE.z);
    assert.ok(far > 0.9 && far < 1.6, `${at.getX(i)}, ${at.getZ(i)}`);
  }
  scenery.dispose();
});

test('the snow suits the weather, and falls behind Pip', () => {
  const scenery = createScenery();
  assert.deepEqual(Object.keys(SNOW).sort(), Object.keys(SEAS).sort(), 'every place');
  for (const place of Object.keys(SEAS)) {
    scenery.look(place);
    assert.equal(part(scenery, 'snow').count, SNOW[place], place);
  }
  assert.equal(SNOW.party, 0, 'a warm evening');
  scenery.look('storm');
  scenery.update(1, false);
  const before = flakes(scenery);
  scenery.update(1, false);
  assert.notDeepEqual(flakes(scenery), before, 'it falls');
  for (let i = 0; i < part(scenery, 'snow').count; i++) assert.ok(flakes(scenery)[i * 16 + 14] < -0.5, 'behind him');
  scenery.dispose();
});

test('with calm motion the snow and the foam lie still', () => {
  const scenery = createScenery();
  scenery.update(1, false);
  scenery.update(0, true);
  const [snow, wide] = [flakes(scenery), part(scenery, 'foam').scale.x];
  scenery.update(1, true);
  assert.deepEqual(flakes(scenery), snow);
  assert.equal(part(scenery, 'foam').scale.x, wide);
  assert.equal(wide, 1);
  scenery.dispose();
});

/** What StageView asks the renderer and the browser, as an iPad Air 2 answers, also when it says it is a Mac. */
const AIR_2 = {
  platform: 'MacIntel', maxTouchPoints: 5, maxTextureSize: 16384, screenWidth: 768, screenHeight: 1024, modern: false,
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Safari/605.1.15',
};

test('an old tablet, such as an iPad Air 2, and Battery saver have neither', () => {
  assert.equal(isOld(AIR_2), true);
  assert.equal(isOld({ ...AIR_2, userAgent: AIR_2.userAgent.replace('15.6', '18.2'), modern: true }), false);
  for (const [old, fine] of [[true, true], [false, false], [true, false]]) {
    const scenery = createScenery({ old });
    scenery.setFine(fine);
    assert.equal(part(scenery, 'foam').visible, false);
    assert.equal(part(scenery, 'snow').visible, false);
    scenery.dispose();
  }
});
