/** The sizes of the figures: everybody fits on a spot beside the neighbours. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK, PIP, ballsOf, posture } from '../../../src/render/swim/body.js';
import { COLUMN, ROW, planOf } from '../../../src/shared/floe.js';

const reach = (balls, axis, sign) => Math.max(...balls.map((ball) => sign * ball[axis] + ball[3]));
const figures = [
  ...['bobble', 'party', 'muffs', 'top', 'rainbow'].map((hat) => ({ kind: 'penguin', hat, at: 0 })),
  { kind: 'elephant', at: 0 }, { kind: 'basket', at: 0 },
];

test('two neighbours that stand still never touch, whoever they are', () => {
  const all = [...figures.map((figure) => ballsOf(figure)), ballsOf(figures[0], true), BLOCK];
  for (const a of all) {
    for (const b of all) {
      assert.ok(reach(a, 0, 1) + reach(b, 0, -1) < COLUMN, 'side by side');
      assert.ok(reach(a, 2, 1) + reach(b, 2, -1) < ROW, 'one behind the other');
    }
  }
});

test('a lying penguin tips its head back and gets no longer for it', () => {
  const balls = ballsOf(figures[1]);
  const tipped = posture(balls, 'belly', 1.35);
  assert.equal(tipped.length, balls.length);
  assert.ok(Math.min(...tipped.map((ball) => ball[2])) < -0.3, 'the hat goes back');
  assert.equal(posture(balls, 'stand', 1.35), balls);
  assert.equal(posture(ballsOf(figures[5]), 'belly', 1.35), ballsOf(figures[5]), 'the sea elephant has its own head');
});

test('Pip is about as big as the start of a floe seat', () => assert.ok(reach(PIP, 1, 1) > 1.4));

test('a level says how many swim and where Pip stands', () => {
  const level = { id: 1, place: 'floe', rows: ['rR.E', 'b..F', '*yg.'], plan: [], role: 'show', dots: 1 };
  const plan = planOf(level);
  assert.equal(plan.swimmers, 6);
  assert.deepEqual(Object.keys(plan.seats), ['middle']);
  assert.deepEqual(Object.keys(planOf({ ...level, pip: 'left' }).seats), ['left', 'right']);
});
