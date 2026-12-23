/**
 * The guests of parts 7 to 13 (docs/plan.md, K2): none of them goes through what
 * it has beside it. The tip of a tail or of a flipper may brush it, no more.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { one } from './drawn.js';

/** How far a point lies inside an ellipsoid, or a negative number outside it. */
const inside = (v, [x, y, z], [rx, ry, rz]) => (1 - Math.hypot((v.x - x) / rx, (v.y - y) / ry, (v.z - z) / rz)) * Math.min(rx, ry, rz);

/** Each prop as its file builds it, in parts of the guest's height: how deep a point lies in it. */
const PROPS = {
  chinstrap: { tall: 0.9, deep: (v) => Math.min(0.19 - v.y, 0.25 - Math.abs(v.x - 0.62), 0.25 - Math.abs(v.z)) },
  magellanic: { tall: 0.9, deep: (v) => inside(v, [0.94, 0.02, -0.1], [0.34, 0.34, 0.34]) },
  yellowEyed: {
    tall: 0.96,
    deep: (v) => Math.max(...[[0, 0.33, 0, 0.3, 0.38], [-0.22, 0.22, 0.05, 0.19, 0.24], [0.21, 0.2, 0.04, 0.18, 0.22], [0.04, 0.6, -0.02, 0.2, 0.22], [-0.1, 0.18, 0.18, 0.16, 0.2]]
      .map(([x, y, z, r, h]) => inside(v, [0.82 + x, y, 0.06 + z], [r * 0.9, h * 0.9, r * 0.9]))),
  },
};

/** The most that any tip may brush a prop. */
const BRUSH = 0.075;

test('nobody goes through the block, the burrow or the bush beside it', () => {
  for (const [name, { tall, deep }] of Object.entries(PROPS)) {
    const { guest, vertices, own } = one(name, 'high');
    for (const [what, seconds] of /** @type {const} */ ([['live', 40], ['act', guest.long], ['arrive', guest.arrive.long]])) {
      for (let t = 0; t <= seconds; t += 1 / 20) {
        guest.pose(what, t);
        let worst = -1;
        vertices().forEach((v, i) => {
          if (v && own[i] && v.y > 0) worst = Math.max(worst, deep(v.divideScalar(tall)) * tall);
        });
        assert.ok(worst < BRUSH, `${name}: ${worst.toFixed(3)} into it at ${what} ${t.toFixed(2)}`);
      }
    }
  }
});

test('the sea elephant throws snow only at a tap, and it is gone when it rears up', () => {
  const { guest, mesh, bone } = one('seaElephant');
  const snow = mesh.skeleton.bones.filter((b) => b.name.startsWith('snow')).map((b) => b.name);
  const seen = () => snow.filter((name) => bone(name).scale.x > 0.05).length;
  for (const [what, t, calm, expected] of /** @type {const} */ ([
    ['live', 3, false, 0], ['arrive', 2, false, 0], ['act', 0.05, false, 0], ['act', 3.2, false, 5], ['act', 4.5, false, 0], ['act', 3.2, true, 0],
  ])) {
    guest.pose(what, t, calm);
    assert.equal(seen(), expected, `${what} at ${t}${calm ? ', calm' : ''}`);
  }
});
