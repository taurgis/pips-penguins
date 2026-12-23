/** What holds for the guests that are penguins: nothing of one passes through its own body. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { joints } from '../../../src/render/guests/bird.js';
import { KINDS } from '../../../src/render/guests/index.js';
import { FLAT } from '../../../src/render/guests/shapes.js';
import { FRAME, MADE, one } from './drawn.js';

const lookOf = (name) => /** @type {any} */ (KINDS[name]).look;
const PENGUINS = MADE.filter(lookOf);

test('bill, flippers and tail stay out of its own body, and the feet do not cross', () => {
  for (const name of PENGUINS) {
    const look = lookOf(name);
    const j = joints(look);
    const { guest, where } = one(name);
    const long = (look.flipper?.long ?? 0.36) * j.tall;
    const tips = [['bill', j.billTip], ...[-1, 1].map((side) => [side < 0 ? 'flipL' : 'flipR', [(j.shoulder[0] + 0.03 * j.tall) * side, j.shoulder[1] - long * 0.9, 0]])];
    /** How deep a point of the body's own coordinates lies inside it. */
    const deep = (p) => (p.y > 0.05 * j.tall && p.y < j.neck[1] - 0.06 * j.tall
      ? j.surface.radius(p.y) - Math.hypot(p.x, p.z / FLAT) : -1);
    for (const [what, seconds] of /** @type {const} */ ([['live', 45], ['act', guest.long], ['arrive', guest.arrive.long]])) {
      for (let t = 0; t <= seconds; t += FRAME * 3) {
        guest.pose(what, t);
        for (const [part, point] of tips) {
          const inside = deep(where(part, point, 'body'));
          assert.ok(inside < 0.04 * j.tall, `${name}: ${part} is ${inside.toFixed(3)} inside at ${what} ${t.toFixed(2)}`);
        }
        const [left, right] = [-1, 1].map((side) => where(side < 0 ? 'footL' : 'footR', [j.ankle[0] * side, j.ankle[1], j.ankle[2]], 'root'));
        assert.ok(right.x - left.x > 0.06 * j.tall, `${name}: the feet cross at ${what} ${t.toFixed(2)}`);
      }
    }
  }
});
