/**
 * Levels 1 to 10 with a keyboard only: Enter on the buttons, arrows to walk over the floe, Enter to
 * pick and an arrow to swap, Escape for a step back.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/core/session.js';
import { arrived, deadEnd, fromPenguin, key, LANDSCAPE, serveGame, solved } from './game.mjs';
import { FIRST_TEN } from './journey.mjs';

const game = serveGame();

/** The arrow that points from one spot to a neighbour. */
const arrowTo = (width, a, b) => ({ [-1]: 'ArrowLeft', 1: 'ArrowRight', [-width]: 'ArrowUp', [width]: 'ArrowDown' })[b - a];

/** Walks the ring to a spot with the arrows, then picks and swaps.
 * @param {import('playwright').Page} page @param {import('../../src/contracts.js').Level} level
 * @param {{ a: number, b: number }} move */
async function keySwap(page, level, { a, b }) {
  const width = level.rows[0].length;
  const away = () => page.evaluate((spot) => {
    const mark = /** @type {HTMLElement|null} */ (document.querySelector('.tap-mark:not([hidden])'));
    const to = window.__pip.screenOf({ spot });
    return mark ? { x: to.x - parseFloat(mark.style.left), y: to.y - parseFloat(mark.style.top) } : null;
  }, a);
  // The first arrow only shows the ring.
  if (!await away()) await page.keyboard.press('ArrowDown');
  for (let presses = 0; presses < 20; presses += 1) {
    const { x, y } = await away();
    if (Math.hypot(x, y) < 8) break;
    const sideways = Math.abs(x) > Math.abs(y);
    await page.keyboard.press(sideways ? (x > 0 ? 'ArrowRight' : 'ArrowLeft') : (y > 0 ? 'ArrowDown' : 'ArrowUp'));
  }
  const gap = await away();
  assert.ok(Math.hypot(gap.x, gap.y) < 8, `level ${level.id}: the ring does not reach spot ${a}`);
  await page.keyboard.press('Enter');
  await page.keyboard.press(arrowTo(width, a, b));
}

test('the first ten levels with a keyboard', { timeout: 300_000 }, async () => {
  const { context, page, problems } = await game.open(LANDSCAPE);
  await page.waitForSelector(key('play'));
  await page.keyboard.press('Enter');
  for (const level of FIRST_TEN) {
    await arrived(page, level.id);
    if (level.id === 4) {
      await keySwap(page, level, deadEnd(level));
      await page.waitForSelector(`${key('undo')}.is-glowing`);
      await page.keyboard.press('Escape');
      await arrived(page, 4);
    }
    const session = createSession(level);
    for (const move of level.plan) {
      await arrived(page, level.id);
      await keySwap(page, level, fromPenguin(session, move));
      session.play(move);
    }
    await page.waitForSelector('.play-card:not([hidden])');
    assert.equal((await solved(page)).includes(level.id), true, `level ${level.id}`);
    // The large button of the card has the focus.
    await page.keyboard.press('Enter');
  }
  // On the card of the finished part the focus was on the way on: the keyboard is in part 2 now.
  await arrived(page, FIRST_TEN.length + 1);
  assert.deepEqual(problems, []);
  await context.close();
});
