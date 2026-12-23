/** What only some guests of parts 14 to 20 have to keep to (docs/progress/K3.md). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Matrix4 } from 'three';
import { joints } from '../../../src/render/guests/bird.js';
import { HUDDLE, TALL } from '../../../src/render/guests/chicks.js';
import { KINDS } from '../../../src/render/guests/index.js';
import { FLAT } from '../../../src/render/guests/shapes.js';
import { FRAME, one } from './drawn.js';

/** The vertices that hang on one of `parts`, as that part's carrier `within` sees them at rest. */
function carried({ guest, mesh, vertices }, parts, within) {
  const { skeleton } = mesh;
  const index = mesh.geometry.getAttribute('skinIndex');
  const all = vertices();
  guest.object.updateMatrixWorld(true);
  const at = skeleton.bones.findIndex((bone) => bone.name === within);
  const back = new Matrix4().multiplyMatrices(skeleton.bones[at].matrixWorld, skeleton.boneInverses[at]).invert();
  return all.filter((v, i) => v && parts.includes(skeleton.bones[index.getX(i)].name)).map((v) => v.applyMatrix4(back));
}

test('no chick goes through another, while they stand and while they change places', () => {
  const chicks = one('chicks');
  const names = Object.keys(HUDDLE);
  /** The middle of the body of each, on the ground. */
  const middles = () => names.map((name) => {
    const [x, , z] = HUDDLE[name].at;
    return chicks.where(name, [x, 0.36 * TALL * HUDDLE[name].size, z]);
  });
  for (const [what, seconds] of /** @type {const} */ ([['live', 40], ['act', 5.4], ['arrive', 3]])) {
    for (let t = 0; t <= seconds; t += FRAME * 2) {
      // While they are still far off they are drawn small.
      if (what === 'arrive' && t < 0.7) continue;
      chicks.guest.pose(what, t);
      const at = middles();
      for (let a = 0; a < names.length; a += 1) {
        for (let b = a + 1; b < names.length; b += 1) {
          const least = 0.29 * TALL * (HUDDLE[names[a]].size + HUDDLE[names[b]].size);
          const apart = Math.hypot(at[a].x - at[b].x, at[a].z - at[b].z);
          assert.ok(apart > least, `${names[a]} and ${names[b]} at ${what} ${t.toFixed(2)}: ${apart.toFixed(3)} of ${least.toFixed(3)}`);
        }
      }
    }
  }
});

test('the chick in the front does change places with the one in the middle', () => {
  const chicks = one('chicks');
  chicks.guest.pose('act', 2.5);
  const [x, y, z] = HUDDLE.front.at;
  assert.ok(chicks.where('front', [x, y, z]).distanceTo(chicks.where('mid', HUDDLE.mid.at)) > 0.3);
  assert.ok(chicks.where('front', [x, y, z]).z < 0.05, 'the front one is in the middle now');
});

test('the emperor feeds its chick bill to beak, and does not go into its head', () => {
  const emperor = one('emperor', 'high');
  const look = /** @type {any} */ (KINDS.emperor).look;
  const j = joints(look);
  // The chick as emperor.js seats it: 0.44 high, on its parent's toes.
  const seat = (up, forward) => [0, 0.085 + up * 0.44, 0.43 + forward * 0.44];
  let nearest = Infinity;
  for (let t = 1.8; t <= 3; t += FRAME) {
    emperor.guest.pose('act', t);
    const bill = emperor.where('bill', j.billTip, 'tip');
    nearest = Math.min(nearest, bill.distanceTo(emperor.where('chickHead', seat(0.745, 0.31), 'tip')));
    const head = bill.distanceTo(emperor.where('chickHead', seat(0.79, 0), 'tip'));
    assert.ok(head > 0.14 * 0.44, `the bill is in the chick at ${t.toFixed(2)}: ${head.toFixed(3)}`);
  }
  assert.ok(nearest < 0.06, `they meet: ${nearest.toFixed(3)}`);
});

test('the erect-crested penguin lays its crest down and puts it up again', () => {
  const erect = one('erectCrested', 'high');
  const top = (t) => {
    erect.guest.pose('act', t);
    return Math.max(...carried(erect, ['crestL', 'crestR'], 'head').map((v) => v.y));
  };
  const up = top(0);
  assert.ok(top(0.7) < up - 0.06, 'down');
  assert.ok(Math.abs(top(1.2) - up) < 0.03, 'up again');
  assert.ok(top(1.75) < up - 0.06, 'and once more');
});

test('the long plumes of the northern rockhopper stay outside its body', () => {
  const rockhopper = one('northernRockhopper', 'high');
  const look = /** @type {any} */ (KINDS.northernRockhopper).look;
  const j = joints(look);
  for (const [what, seconds] of /** @type {const} */ ([['live', 45], ['act', 6]])) {
    for (let t = 0; t <= seconds; t += FRAME * 3) {
      rockhopper.guest.pose(what, t);
      for (const v of carried(rockhopper, ['plumeL', 'plumeR'], 'body')) {
        if (v.y > j.neck[1] - 0.06 * j.tall) continue;
        const deep = j.surface.radius(v.y) - Math.hypot(v.x, v.z / FLAT);
        assert.ok(deep < 0.02 * j.tall, `${deep.toFixed(3)} inside at ${what} ${t.toFixed(2)}`);
      }
    }
  }
});
