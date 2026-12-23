/** Levels 1 to 10 on an upright phone, by swiping. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { createSession } from '../../src/core/session.js';
import { arrived, fromPenguin, key, PORTRAIT, serveGame, solved, swipeSwap } from './game.mjs';
import { journey } from './journey.mjs';

const game = serveGame();

test('the first ten levels, from the first tap to the map', { timeout: 300_000 }, async () => {
  const device = await game.open(PORTRAIT);
  await journey(device, 'upright');
  await device.context.close();
});

test('swipes as fast as a program makes them are never lost', { timeout: 300_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT);
  await page.click(key('play'));
  for (const level of LEVELS) {
    await arrived(page, level.id);
    const session = createSession(level);
    // Not waiting for a single picture: a finger that lands puts everything where it belongs.
    for (const move of level.plan) {
      await swipeSwap(page, fromPenguin(session, move));
      session.play(move);
    }
    await page.waitForSelector('.play-card:not([hidden])');
    assert.equal((await solved(page)).includes(level.id), true, `level ${level.id}`);
    if (level.id < LEVELS.length) await page.click(key('next'));
  }
  assert.deepEqual(problems, []);
  await context.close();
});
