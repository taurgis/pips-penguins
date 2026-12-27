/**
 * The buttons over the floe in the built game: they are named, a finger goes
 * through them, and Tab and Enter alone solve the first level of every idea.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/core/session.js';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, fromPenguin, key, PORTRAIT, serveGame, shot } from './game.mjs';

const game = serveGame();
const SLOW = { timeout: 90_000 };

/** The first level of every idea. */
const LESSONS = [...new Map(LEVELS.filter((level) => level.lesson).reverse().map((level) => [level.lesson.idea, level])).values()]
  .sort((a, b) => a.id - b.id);

/** On a fresh device into this level, as somebody who has solved all before it. */
async function into(level) {
  const solved = LEVELS.filter((each) => each.id < level.id).map((each) => each.id);
  // The smallest picture to draw: what the keys can do does not depend on the size.
  const device = await game.open(PORTRAIT, { solved, calm: true });
  await device.page.locator(key('play')).first().press('Enter');
  await arrived(device.page, level.id);
  await device.page.waitForSelector('.board-button', SLOW);
  return device;
}

/** The floe is at rest, and the buttons have looked at it since. */
async function rest(page, level) {
  await arrived(page, level.id);
  // They look every 0.1 s of the game's time, in which a slow frame counts for 0.1 s at most.
  await page.evaluate(() => new Promise((done) => {
    let frames = 0;
    const from = performance.now();
    const tick = () => (++frames >= 8 && performance.now() - from > 500 ? done(null) : requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  }));
  await arrived(page, level.id);
}

/** Tab to the button over a spot or over Pip, and press it. */
async function press(page, level, what) {
  await rest(page, level);
  for (let tabs = 0; tabs < 60; tabs++) {
    const there = await page.evaluate((target) => {
      const node = document.activeElement;
      if (!node?.classList.contains('board-button')) return false;
      const box = node.getBoundingClientRect();
      const at = window.__pip.screenOf(target);
      return Math.hypot(box.x + box.width / 2 - at.x, box.y + box.height / 2 - at.y) < 6;
    }, what);
    if (there) return page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
  }
  return assert.fail(`level ${level.id}: Tab does not reach ${JSON.stringify(what)}`);
}

const hears = (page, words) => page.waitForFunction(
  (text) => new RegExp(text).test(document.querySelector('.board-status').textContent), words.source, SLOW,
);

test('the buttons are named, a finger goes through them, and a swap is said', { timeout: 600_000 }, async () => {
  const level = LEVELS[1];
  const { context, page, problems } = await into(level);
  assert.equal(await page.locator('.board-buttons').getAttribute('aria-label'), 'IJsschots');
  const first = page.locator('.board-button').first();
  assert.match(await first.getAttribute('aria-label'), /^Rij \d, kolom \d: /);
  const box = await first.boundingBox();
  assert.ok(box.width >= 24 && box.height >= 24);
  const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
  assert.equal(under, 'scene', 'a finger lands on the floe');

  const session = createSession(level);
  const { a, b } = fromPenguin(session, level.plan[0]);
  await press(page, level, { spot: a });
  await hears(page, /^Gekozen: pinguïn met /);
  await shot(page, 'board-button-picked');
  await press(page, level, { spot: b });
  await hears(page, /In het water: .*Nog op het ijs: \d|^$/);
  assert.deepEqual(problems, []);
  await context.close();
});

for (const level of LESSONS) {
  test(`level ${level.id} (${level.lesson.idea}) is solved with Tab and Enter alone`, { timeout: 600_000 }, async () => {
    const { context, page, problems } = await into(level);
    const session = createSession(level);
    for (const move of level.plan) {
      if (move.pip && move.pip !== session.state.pip) {
        await press(page, level, { pip: session.state.pip });
        session.walk(move.pip);
      }
      const { a, b } = fromPenguin(session, move);
      await press(page, level, { spot: a });
      await press(page, level, { spot: b });
      session.play(move);
    }
    await page.waitForSelector('.play-card:not([hidden])', SLOW);
    // No button stays over a solved floe, and no ring either.
    await page.waitForSelector('.board-button', { state: 'detached' });
    assert.equal(await page.locator('.tap-mark:not([hidden])').count(), 0);
    assert.deepEqual(problems, []);
    await context.close();
  });
}
