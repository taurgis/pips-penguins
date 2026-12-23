/** The drawing stays inside the balls that the gap test measures (contracts.js, `Pose`). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ballsOf, posture } from '../../../src/render/swim/body.js';
import { HATS, HOWS, one, stand } from './drawn.js';

const outside = (v, balls) => Math.min(...balls.map(([x, y, z, r]) => Math.hypot(v.x - x, v.y - y, v.z - z) - r));

/** How far the body leans in the poses that lie in the water or on the ice. */
const LEANS = { belly: [0.6, 1.5], swim: [1.4], leap: [0.6, 2.5] };

/** The furthest any vertex of anybody sticks out of its balls in one `how`, over time, `k` and lean. */
function furthestOut(how) {
  let most = { by: 0, hat: '' };
  for (const hat of HATS) {
    const { penguins, vertices } = one(hat, 'high');
    for (const lean of LEANS[how] ?? [0]) {
      // The head tips back as the body leans forward, and its balls with it.
      const balls = posture(ballsOf({ kind: 'penguin', hat, at: 0 }), how, lean);
      const tilt = /** @type {[number, number]} */ ([lean, 0]);
      // A standing one has no `k`: it is watched for a minute, by then it has done everything it does.
      const [ks, frames, step] = how === 'stand' ? [1, 300, 0.2] : [11, 8, 0.037];
      for (let i = 0; i < ks; i += 1) {
        for (let n = 0; n < frames; n += 1) {
          penguins.set(0, stand({ how, k: i / 10, tilt }));
          penguins.update(step, false);
          for (const v of vertices()) {
            const by = outside(v, balls);
            if (by > most.by) most = { by, hat };
          }
        }
      }
    }
  }
  return most;
}

for (const how of HOWS) {
  test(`${how}: nothing sticks out of its balls by more than 0.03`, (t) => {
    const { by, hat } = furthestOut(how);
    t.diagnostic(`${by.toFixed(3)} (${hat})`);
    assert.ok(by <= 0.03, `${hat}: ${by.toFixed(3)}`);
  });
}
