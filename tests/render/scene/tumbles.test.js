/** How rarely somebody falls on the board, and what is seen of it (`render/scene/tumbles.js`). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../../src/levels/index.js';
import { createSession } from '../../../src/core/session.js';
import { placeFor } from '../../../src/render/places/index.js';
import { createTumbles } from '../../../src/render/scene/tumbles.js';
import { onBoard, playOut, run } from './fake.js';
import { casesOf } from 'pips-engine/testing/part.mjs';

test('never on the first turn, never two turns in a row, and never in calm motion', () => {
  const tumbles = createTumbles({ random: () => 0 });
  assert.equal(tumbles.next(false), undefined);
  assert.ok(tumbles.next(false) > 0);
  tumbles.fell(1, 0);
  assert.deepEqual([tumbles.next(false), tumbles.next(false)], [undefined, undefined]);
  assert.ok(tumbles.next(false) > 0);
  assert.equal(tumbles.next(true), undefined);
  const unlucky = createTumbles({ random: () => 0.9 });
  for (let i = 0; i < 20; i += 1) assert.equal(unlucky.next(false), undefined);
});

/** Play the plans of the levels, on one board, until somebody has fallen; what was shown of it. */
async function firstFall(how, levels = LEVELS) {
  const { board } = onBoard(LEVELS[0], how);
  for (const level of levels) {
    const session = createSession(level);
    board.load(level, session.state, placeFor(level.place));
    const stars = () => board.picture && [...board.picture.poses].find(([, pose]) => pose?.dizzy);
    for (const move of level.plan) {
      if (move.pip && session.state.pip !== move.pip) { session.walk(move.pip); board.walk(move.pip); run(board, 1); }
      let seen = null;
      await playOut(board, session.play(move), () => {}, () => { seen ??= stars(); });
      if (seen) return { board, session, stars, level };
    }
  }
  board.dispose();
  return null;
}

test('who fell has stars over its head for a moment, and then they are gone', async () => {
  const fall = await firstFall({ random: () => 0 });
  assert.ok(fall, 'somebody falls somewhere in ten levels');
  const { board, stars } = fall;
  run(board, 3);
  assert.equal(stars(), undefined);
  board.dispose();
});

test('a finger that does not wait, or a level anew, takes the stars away', async () => {
  const fall = await firstFall({ random: () => 0 });
  const { board, session, level, stars } = fall;
  board.load(level, session.state, placeFor(level.place));
  run(board, 0.1);
  assert.equal(stars(), undefined);
  board.dispose();
});

test('without luck nobody has stars', async () => {
  assert.equal(await firstFall(undefined, casesOf(import.meta.url, LEVELS)), null);
});
