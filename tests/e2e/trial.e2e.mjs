/**
 * The try-out of a steady 30 (`app/trial.js`): only with `?rustig` behind the
 * address, and the level plays as it always does.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, PORTRAIT, serveGame, shot, solve } from './game.mjs';

const game = serveGame();

test('the try-out is on only when the address asks for it', { timeout: 240_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT, { quality: 'auto' });
  assert.equal(await page.locator('.trial-mark').count(), 0);
  await page.goto(`${game.url}?rustig`);
  await page.waitForFunction(() => window.__pip);
  assert.equal(await page.locator('.trial-mark').textContent(), '30');
  await page.click(key('play'));
  await arrived(page, 1);
  await shot(page, 'trial-level');
  await solve(page, LEVELS[0]);
  await page.waitForSelector('.play-card:not([hidden])');
  assert.deepEqual(problems, []);
  await context.close();
});
