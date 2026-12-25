/**
 * The first ten levels from the first tap to the last card, with everything a child does on the way:
 * getting stuck and stepping back, holding a penguin and letting go, starting again, leaving through
 * Home and coming back after a reload, where the level is still half played. Run upright and on its side.
 */
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, deadEnd, fromPenguin, key, shot, solve, solved, swipeSwap } from './game.mjs';
import { createSession } from '../../src/core/session.js';

/** Part 1: what these journeys are about. Later parts are played by parts.mjs. */
export const FIRST_TEN = LEVELS.slice(0, 10);

/** A finger that pushes a penguin less than half the way and lets go.
 * @param {import('playwright').Page} page @param {{ a: number, b: number }} move */
async function holdAndLetGo(page, { a, b }) {
  const [from, to] = await page.evaluate((spots) => spots.map((spot) => window.__pip.screenOf({ spot })), [a, b]);
  const finger = await page.context().newCDPSession(page);
  const send = (type, point) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
  await send('touchStart', from);
  for (const k of [0.2, 0.4]) {
    await send('touchMove', { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k });
    await page.waitForTimeout(60);
  }
  await send('touchEnd');
  await finger.detach();
}

/** The card is up; its large button leads on. After the tenth, the card of the part leads home. */
async function onFromCard(page, id) {
  await page.waitForSelector('.play-card:not([hidden])');
  assert.deepEqual((await solved(page)).sort((x, y) => x - y), Array.from({ length: id }, (_, n) => n + 1));
  if (id < FIRST_TEN.length) {
    await page.click(key('next'));
    return;
  }
  await page.click(`.play-card--part ${key('home')}`);
  // As a person does: at once, a second tap on the same spot would be taken for the first one's echo.
  await page.waitForTimeout(500);
  await page.click(key('map'));
}

/** Ten levels by swiping, or a stretch of them on a device whose save has the ones before.
 * @param {Awaited<ReturnType<ReturnType<typeof import('./game.mjs').serveGame>['open']>>} device */
export async function journey({ page, problems }, name, levels = FIRST_TEN) {
  await page.click(key('play'));
  for (const level of levels) {
    await arrived(page, level.id);
    const first = fromPenguin(createSession(level), level.plan[0]);

    if (level.id === 3) {
      // Held less than half the way and let go: nothing is played.
      await holdAndLetGo(page, first);
      await arrived(page, 3);
      assert.equal(await page.isVisible(key('undo')) && await page.isEnabled(key('undo')), false);
    }
    if (level.id === 4) {
      // Stuck, and one step back.
      await swipeSwap(page, deadEnd(level));
      await page.waitForSelector(`${key('undo')}.is-glowing`);
      await shot(page, `stuck-${name}`);
      await page.click(key('undo'));
      await arrived(page, 4);
    }
    if (level.id === 5) {
      // Start again after one swap.
      await swipeSwap(page, first);
      await arrived(page, 5);
      await page.click(key('restart'));
      await arrived(page, 5);
    }
    if (level.id === 6) {
      // Home after one swap, a reload, and on where it was left. One step back to the start.
      await swipeSwap(page, first);
      await arrived(page, 6);
      await page.click(key('home'));
      await page.waitForSelector(key('play'));
      await page.reload();
      await page.waitForFunction(() => window.__pip);
      await page.click(key('play'));
      await arrived(page, 6);
      await page.click(key('undo'));
      await arrived(page, 6);
    }

    await solve(page, level, swipeSwap);
    if (level.id === 4 || level.id === 10) await shot(page, `solved-${level.id}-${name}`);
    await onFromCard(page, level.id);
  }
  // Where the last card led: the map after the tenth, the next level after any other.
  const last = levels[levels.length - 1].id;
  if (last === FIRST_TEN.length) await page.waitForSelector(key('part-1'));
  else await arrived(page, last + 1);
  assert.deepEqual(problems, []);
}
