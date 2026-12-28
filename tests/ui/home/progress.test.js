/** What the start screen and the map show (docs/plan.md, H1). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { stretches } from 'pips-engine/ui/walk/progress.js';
import { guestsBeside, partsOf, waitingLevel } from '../../../src/ui/home/progress.js';
import { levels, upTo } from './harness.js';

test('a part is reached when something of it can be played, and finished when all is solved', () => {
  const parts = partsOf(levels(30), upTo(10));
  assert.deepEqual(parts.map(({ reached, finished }) => [reached, finished]), [[true, true], [true, false], [false, false]]);
  assert.deepEqual(parts[1].slots.slice(0, 2).map((slot) => slot.state), ['open', 'ahead']);
});

test('a part with only some levels live is never finished', () => {
  const [part] = partsOf(levels(3), upTo(3));
  assert.equal(part.finished, false);
});

test('parts in one place make one stretch of the way', () => {
  const found = stretches(partsOf(levels(70), []));
  assert.deepEqual(found.map(({ place, parts }) => [place, parts.length]), [['floe', 2], ['slide', 3], ['crystal', 2]]);
});

test('waiting: the next open level, or nothing when all that is live is solved', () => {
  assert.equal(waitingLevel(levels(10), upTo(4)), 5);
  assert.equal(waitingLevel(levels(4), upTo(4)), null);
});

test('at most three guests sit beside Pip, the newest first', () => {
  const parts = partsOf(levels(50), upTo(40));
  assert.deepEqual(guestsBeside(parts, null), ['king', 'adelie', 'rockhopper']);
  assert.deepEqual(guestsBeside(parts, { part: 1 }), ['gentoo', 'king', 'adelie']);
  assert.deepEqual(guestsBeside(parts, { feat: 'chain' }), ['king', 'adelie', 'rockhopper']);
  assert.deepEqual(guestsBeside(partsOf(levels(9), upTo(9)), null), []);
});
