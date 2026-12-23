/** A row of levels from start to finish, each one swiped as its plan says. */
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { LEVELS_PER_PART } from '../../src/shared/campaign.js';
import { arrived, key, shot, solve, solved, swipeSwap } from './game.mjs';

/**
 * Press Play on the device as it is kept and solve these levels one after the other.
 *
 * @param {ReturnType<typeof import('./game.mjs').serveGame>} game
 * @param {{ name: string, viewport: { width: number, height: number }, levels: readonly import('../../src/contracts.js').Level[] }} run
 */
export async function playThrough(game, { name, viewport, levels }) {
  // Everything before the first of them is solved, as a child that got this far has it.
  const before = LEVELS.filter((level) => level.id < levels[0].id).map((level) => level.id);
  const { context, page, problems } = await game.open(viewport, before.length ? { solved: before } : undefined);
  await page.click(key('play'));
  for (const level of levels) {
    await arrived(page, level.id);
    // The floe still comes out of the sea for half a second: a picture waits for it.
    if (process.env.PIP_SHOTS) await page.waitForTimeout(1000);
    await shot(page, `${name}-${level.id}`);
    await solve(page, level, swipeSwap);
    await page.waitForSelector('.play-card:not([hidden])');
    // A finished part has a card of its own, with two ways on.
    if (level.id % LEVELS_PER_PART === 0) await page.waitForSelector('.play-card--part');
    await shot(page, `${name}-${level.id}-solved`);
    assert.ok((await solved(page)).includes(level.id), `level ${level.id} is solved`);
    if (level !== levels[levels.length - 1]) await page.click(key('next'));
  }
  assert.deepEqual((await solved(page)).sort((x, y) => x - y), [...before, ...levels.map((level) => level.id)]);
  assert.deepEqual(problems, []);
  await context.close();
}
