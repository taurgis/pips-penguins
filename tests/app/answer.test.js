/** A finger on the floe: what waits for a turn, what is answered, and the card after the party. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { move, setUp, settled } from './game-screen.js';

test('a finger that lands while a turn still moves waits, and the rest of the turn hurries', async () => {
  const t = setUp({ solved: [1, 2] });
  t.game.start(3);
  const [first, second] = LEVELS[2].plan;
  move(t, first);
  const finished = t.of('board.finish').length;
  for (const spot of [second.a, second.b]) {
    t.game.down(1000 + spot, 0);
    t.game.up(1000 + spot, 0, false);
  }
  assert.equal(t.of('board.finish').length, finished, 'the picture is not cut');
  assert.equal(t.of('board.hurry').length > 0, true);
  assert.equal(t.of('marks.ring').length, 2, 'both taps are answered at once');
  assert.equal(t.of('board.play').length, 1);
  await t.rest();
  assert.equal(t.of('board.play').length, 2, 'then the move that waited');
});

test('in calm motion a finger cuts, and is answered at once', async () => {
  const t = setUp({ solved: [1, 2], calm: true });
  t.game.start(3);
  const [first, second] = LEVELS[2].plan;
  move(t, first);
  const finished = t.of('board.finish').length;
  move(t, second);
  assert.equal(t.of('board.finish').length, finished + 1);
  assert.equal(t.of('board.hurry').length, 0);
  assert.equal(t.of('board.play').length, 2);
  await settled();
  assert.equal(t.of('ui.turned').length, 1, 'and only once');
});

test('the first turn of a level that shows something new goes at its own pace', () => {
  const t = setUp();
  t.game.start(1);
  move(t, LEVELS[0].plan[0]);
  t.tap({ spot: LEVELS[0].plan[0].a });
  assert.equal(t.of('board.hurry').length, 0);
});

test('a button that acts on the floe waits for the turn too', async () => {
  const t = setUp({ solved: [1, 2] });
  t.game.start(3);
  move(t, LEVELS[2].plan[0]);
  t.callbacks().onUndo();
  assert.equal(t.of('board.show').length, 0);
  assert.equal(t.of('board.hurry').length, 1);
  await t.rest();
  assert.equal(t.of('board.show').length, 1);
});

test('a touch that nothing answers gets a ring, a penguin that comes up only a tick', () => {
  const t = setUp({ solved: [1, 2] });
  t.game.start(3);
  t.tap(null);
  assert.equal(t.of('marks.ring').length, 1);
  assert.equal(t.of('marks.tick').length, 1);
  t.tap({ spot: LEVELS[2].plan[0].a });
  assert.equal(t.of('marks.ring').length, 1);
  assert.equal(t.of('marks.tick').length, 2);
});

test('a tap brings the card, the next one ends the party', async () => {
  const t = setUp();
  t.game.start(1);
  move(t, LEVELS[0].plan[0]);
  await t.rest();
  assert.equal(t.of('ui.solved').length, 0);
  assert.equal(t.callbacks().skip(), true);
  assert.equal(t.of('ui.solved').length, 1);
  assert.equal(t.callbacks().skip(), true);
  assert.equal(t.callbacks().skip(), false);
});
