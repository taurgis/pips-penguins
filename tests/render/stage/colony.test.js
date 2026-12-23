/**
 * Pip's island (docs/plan.md, R1; docs/design.md sections 8 and 9): who stands
 * where, who climbs out of the sea, what it costs to draw, and who stands beside
 * Pip on the start screen. Counted from the scene, without a renderer.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATS } from '../../../src/core/feats.js';
import { KINDS } from '../../../src/render/guests/index.js';
import { createColonyScene } from '../../../src/render/stage/colony.js';
import { besidePip, groundOf, PIP_ROOM } from '../../../src/render/stage/colony-beside.js';
import { isFree } from '../../../src/render/stage/colony-island.js';
import { colonyLayout, rectOf, under } from '../../../src/render/stage/colony-layout.js';
import { ROOMS } from '../../../src/render/stage/colony-rooms.js';
import { TREASURES } from '../../../src/render/stage/colony-treasures.js';
import { GUESTS } from '../../../src/shared/guests.js';

const DT = 1 / 30;
const NAMES = GUESTS.map((guest) => guest.name).filter((name) => name in KINDS);
/** The canvas on a phone, a small phone on its side, a tablet and two extremes. */
const ASPECTS = [0.45, 0.75, 1, 1.6, 2.4];

const items = (guests, treasures) => [
  ...guests.map((name) => ({ key: name, box: ROOMS[name].reach })),
  ...treasures.map((feat) => ({ key: `treasure:${feat}`, box: TREASURES[feat].foot })),
];

const overlap = (a, b) => a.u0 < b.u1 - 1e-9 && a.u1 > b.u0 + 1e-9 && a.v0 < b.v1 - 1e-9 && a.v1 > b.v0 + 1e-9;

test('nobody stands in front of or reaches into anybody, and all are on the screen', () => {
  for (let guests = 0; guests <= NAMES.length; guests += 1) {
    for (const treasures of [0, 1, 3, FEATS.length]) {
      const there = items(NAMES.slice(0, guests), FEATS.slice(0, treasures));
      for (const aspect of ASPECTS) {
        const { spots, view } = colonyLayout(there, aspect);
        const rects = there.map((item) => rectOf(item.box, spots.get(item.key)));
        const what = `${guests} guests, ${treasures} treasures at ${aspect}`;
        rects.forEach((a, i) => {
          assert.ok(a.u0 > -view.width / 2 && a.u1 < view.width / 2, `${what}: ${there[i].key} off the side`);
          assert.ok(a.v0 > -view.height / 2 && a.v1 < view.height / 2, `${what}: ${there[i].key} off the top or bottom`);
          for (let j = i + 1; j < rects.length; j += 1) {
            assert.ok(!overlap(a, rects[j]), `${what}: ${there[i].key} and ${there[j].key}`);
          }
        });
        assert.ok(Math.abs(view.width / view.height - aspect) < 1e-9);
      }
    }
  }
});

test('three guests make a little group, not a queue', () => {
  const three = items(['gentoo', 'rockhopper', 'adelie'], []);
  const { spots } = colonyLayout(three, 0.75);
  const across = new Set([...spots.values()].map((spot) => spot.x.toFixed(2)));
  const deep = [...spots.values()].map((spot) => spot.z);
  assert.ok(across.size === 3 && Math.max(...deep) - Math.min(...deep) > 0.5);
});

test('a finger finds what it is on, and the nearest one when it is just beside it', () => {
  const placed = [{ key: 'a', box: /** @type {any} */ ([-0.2, 0.2, -0.2, 0.2, 0.5]), spot: { x: 0, z: 0 } }];
  assert.equal(under(placed, 0, 0.1, 0.1), 'a');
  assert.equal(under(placed, 0.25, 0.1, 0.1), 'a');
  assert.equal(under(placed, 0.6, 0.1, 0.1), null);
});

test('stones and snow keep out of everybody’s way, in front and behind', () => {
  const boxes = [{ box: ROOMS.king.reach, spot: { x: 0, z: 0 } }];
  assert.equal(isFree(0, 0, 0.1, 0.2, boxes), false);
  assert.equal(isFree(0, 0.9, 0.1, 0.6, boxes), false, 'tall in front of it');
  assert.equal(isFree(0, -0.9, 0.2, 0.2, boxes), true, 'behind it');
  assert.equal(isFree(2, 0, 0.2, 0.2, boxes), true);
});

/** The island on a canvas, built to the end. */
function island(colony, { calm = false, quality = 'saver', width = 343, height = 420, sound } = {}) {
  const content = createColonyScene({ now: () => 0 });
  content.setQuality(/** @type {any} */ (quality));
  content.setCalm(calm);
  content.resize(width, height);
  content.show(colony, sound);
  content.update(DT);
  return content;
}

test('only who was earned is there, and an unknown name holds nothing up', () => {
  const content = island({ guests: ['gentoo', 'a-guest-to-come'], treasures: ['chain', 'something'] });
  assert.ok(content.settled);
  assert.deepEqual(content.placed.map((item) => item.key), ['gentoo', 'treasure:chain']);
  content.dispose();
});

test('a tap on one finds it, and it does its own thing and is heard', () => {
  const heard = [];
  const content = island({ guests: ['gentoo', 'king'], treasures: [] }, { sound: (name) => heard.push(name) });
  const unit = 343 / content.view.width;
  for (const item of content.placed) {
    const rect = rectOf(item.box, item.spot);
    const x = 343 / 2 + ((rect.u0 + rect.u1) / 2) * unit;
    const y = 420 / 2 - ((rect.v0 + rect.v1) / 2) * unit;
    assert.equal(content.at(x, y), item.key);
  }
  content.act('king');
  assert.ok(content.lively);
  for (let t = 0; t < 8; t += DT) content.update(DT);
  assert.ok(!content.lively && heard.length > 0);
  content.dispose();
});

test('a guest climbs out of the sea, and what it has with it is set down once it has landed', () => {
  for (const name of NAMES) {
    const heard = [];
    const content = island({ guests: [name], treasures: [], arriving: name }, { sound: (which) => heard.push(which) });
    const [item] = content.placed;
    const { long } = item.figure.arrive;
    assert.ok(!content.settled, `${name} is on its way`);
    let t = DT;
    for (; !content.settled && t < 12; t += DT) {
      content.update(DT);
      if (t + DT < long * 0.65) {
        for (const bone of item.props) assert.equal(bone.scale.y, 0, `${name}: ${bone.name} is there too soon`);
      }
    }
    assert.ok(t >= long - DT && t < long + 2 * DT, `${name} arrives after ${long}`);
    content.update(DT);
    // Some of them a guest only brings out now and then; the others are all there.
    if (item.props.length) assert.ok(item.props.some((bone) => bone.scale.y > 0.5), `${name}: its things never came`);
    assert.ok(heard.length > 0, name);
    content.dispose();
  }
});

test('in calm motion a new guest is simply there', () => {
  const content = island({ guests: ['little'], treasures: [], arriving: 'little' }, { calm: true });
  assert.ok(content.settled);
  assert.ok(content.placed[0].props.some((bone) => bone.scale.y > 0.5));
  content.dispose();
});

/** What would be drawn: meshes and triangles. */
function cost(scene) {
  let calls = 0;
  let triangles = 0;
  const look = (node) => {
    if (!node.visible) return;
    if (node.isMesh) {
      const { index, attributes } = node.geometry;
      calls += 1;
      triangles += ((index?.count ?? attributes.position.count) / 3) * (node.isInstancedMesh ? node.count : 1);
    }
    node.children.forEach(look);
  };
  look(scene);
  return { calls, triangles };
}

test('the full island is within budget at every quality', () => {
  for (const [quality, calls, triangles] of /** @type {const} */ ([['high', 80, 200000], ['balanced', 60, 100000], ['saver', 40, 40000]])) {
    const content = island({ guests: NAMES, treasures: [...FEATS] }, { quality, width: 744, height: 900 });
    assert.ok(content.settled);
    const got = cost(content.scene);
    assert.ok(got.calls <= calls && got.triangles <= triangles, `${quality}: ${got.calls} calls, ${Math.round(got.triangles)} triangles`);
    content.dispose();
  }
});

const meet = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2];

test('beside Pip nobody reaches into him or into each other, and nobody comes out tiny', () => {
  for (let i = 0; i < NAMES.length; i += 1) {
    for (let j = 0; j < NAMES.length; j += 1) {
      for (let k = 0; k < NAMES.length; k += 3) {
        if (i === j || j === k || i === k) continue;
        const names = [NAMES[i], NAMES[j], NAMES[k]];
        const grounds = besidePip(names).map((place, n) => groundOf(ROOMS[names[n]].reach, place.fit, place.spot.x, place.spot.z));
        grounds.forEach((ground, n) => {
          assert.ok(!PIP_ROOM.some((part) => meet(ground, part)), `${names}: ${names[n]} reaches into Pip`);
          for (let m = n + 1; m < 3; m += 1) assert.ok(!meet(ground, grounds[m]), `${names}: ${names[n]} and ${names[m]}`);
        });
        besidePip(names).forEach((place, n) => assert.ok(place.tall > 0.25, `${names}: ${names[n]} is ${place.tall.toFixed(2)} tall`));
      }
    }
  }
});

test('nothing of a guest without a room of its own is placed beside Pip', () => {
  assert.deepEqual(besidePip(['a-guest-to-come']), [null]);
});
