/**
 * The room of each guest on Pip's island (src/render/stage/colony-rooms.js),
 * held to its meshes: if a guest changes and reaches further than its box, it
 * could reach into its neighbour. The line it prints is the one to put there.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOMS } from '../../../src/render/stage/colony-rooms.js';
import { TREASURES, treasureKind } from '../../../src/render/stage/colony-treasures.js';
import { DETAIL } from '../../../src/render/engine/geo.js';
import { KINDS } from '../../../src/render/guests/index.js';
import { createRigged, shaping } from '../../../src/render/guests/rig.js';
import { GUESTS } from '../../../src/shared/guests.js';
import { eachPoint, INK, measure } from './measure.js';

const up = (n) => Math.ceil((n + INK) * 100) / 100;
const down = (n) => Math.floor((n - INK) * 100) / 100;
const line = (b) => `[${[down(b.x0), up(b.x1), down(b.z0), up(b.z1), up(b.y1)].join(', ')}]`;

/** Whether all of `got` is inside the box. */
const holds = ([x0, x1, z0, z1, top], got) => got.x0 >= x0 && got.x1 <= x1 && got.z0 >= z0 && got.z1 <= z1 && got.y1 <= top;

test('every guest of the game has its room', () => {
  assert.deepEqual(Object.keys(ROOMS).sort(), GUESTS.map((guest) => guest.name).filter((name) => name in KINDS).sort());
});

test('no guest reaches out of its room, standing, at its own thing or on its way in', () => {
  for (const [name, room] of Object.entries(ROOMS)) {
    const got = measure(name);
    for (const part of /** @type {const} */ (['own', 'reach', 'way'])) {
      assert.ok(holds(room[part], got[part]), `${name}: ${part}: ${line(got[part])},`);
    }
    // What is under water stays left of where the land begins.
    assert.equal(got.shore === null, room.shore === null, `${name}: shore`);
    if (got.shore !== null) assert.ok(got.shore <= room.shore, `${name}: shore: ${up(got.shore)},`);
  }
});

test('no treasure reaches out of its foot, idle or tapped', () => {
  const wrong = [];
  for (const [feat, treasure] of Object.entries(TREASURES)) {
    let poked = null;
    const kind = treasureKind([feat], { spot: () => ({ x: 0, z: 0 }), poked: () => poked, calm: () => false });
    let shape;
    for (const step of shaping(kind, DETAIL.balanced, 'balanced', (made) => { shape = made; })) step();
    const figure = createRigged(kind, shape);
    const got = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity, y1: -Infinity };
    const take = () => eachPoint(figure.object.children[0], (p) => {
      got.x0 = Math.min(got.x0, p.x);
      got.x1 = Math.max(got.x1, p.x);
      got.z0 = Math.min(got.z0, p.z);
      got.z1 = Math.max(got.z1, p.z);
      got.y1 = Math.max(got.y1, p.y);
    });
    for (let t = 0; t < 30; t += 0.2) {
      figure.pose('live', t);
      take();
    }
    for (poked = 0; poked <= 2.5; poked += 0.05) {
      figure.pose('live', poked);
      take();
    }
    figure.dispose();
    if (!holds(treasure.foot, got)) wrong.push(`${feat}: foot: ${line(got)},`);
  }
  assert.deepEqual(wrong, []);
});
