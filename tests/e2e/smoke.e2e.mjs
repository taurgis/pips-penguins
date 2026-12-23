/**
 * The built game in a real browser at the size of a small phone: two levels are
 * won by two taps and by swiping, and after one visit the game starts with the
 * network off.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import {
  arrived, key, LANDSCAPE, PORTRAIT, serveGame, shot, solve, solved, swipeSwap, tapSwap,
} from './game.mjs';

const game = serveGame();
const WAYS = [['two taps', tapSwap], ['swiping', swipeSwap]];

for (const [name, how] of WAYS) {
  test(`level 1 is won by ${name}, and Home leads back`, { timeout: 90_000 }, async () => {
    const { context, page, problems } = await game.open(PORTRAIT);
    await page.waitForSelector('#loading.is-done', { state: 'attached' });
    await shot(page, 'start');
    await page.click(key('play'));
    await arrived(page, 1);
    await shot(page, 'level-1');
    await solve(page, LEVELS[0], how);
    await page.waitForSelector(key('next'));
    await shot(page, 'solved-1');
    assert.deepEqual(await solved(page), [1]);
    await page.click(key('next'));
    await arrived(page, 2);
    await page.click(key('home'));
    await page.waitForSelector(key('play'));
    assert.deepEqual(problems, []);
    await context.close();
  });

  test(`level 3 is won by ${name}`, { timeout: 90_000 }, async () => {
    const { context, page, problems } = await game.open(PORTRAIT, { solved: [1, 2] });
    await page.click(key('play'));
    await arrived(page, 3);
    await shot(page, 'level-3');
    await solve(page, LEVELS[2], how);
    await page.waitForSelector('.play-card:not([hidden])');
    assert.deepEqual(await solved(page), [1, 2, 3]);
    assert.deepEqual(problems, []);
    await context.close();
  });
}

test('a level fits a screen on its side', { timeout: 90_000 }, async () => {
  const { context, page, problems } = await game.open(LANDSCAPE, { solved: [1, 2] });
  await shot(page, 'start-wide');
  await page.click(key('play'));
  await arrived(page, 3);
  await shot(page, 'level-3-wide');
  await solve(page, LEVELS[2]);
  await page.waitForSelector('.play-card:not([hidden])');
  await shot(page, 'solved-3-wide');
  assert.deepEqual(problems, []);
  await context.close();
});

test('after one visit the game starts and plays without a network', { timeout: 90_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  // The reload puts the page under the worker's care.
  await page.reload();
  await page.waitForSelector(key('play'));
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__pip);
  await page.click(key('play'));
  await arrived(page, 1);
  await solve(page, LEVELS[0]);
  await page.waitForSelector(key('next'));
  assert.deepEqual(problems, []);
  await context.close();
});
