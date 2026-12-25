/**
 * What low screens show without scrolling: all ten levels of a part, and the whole card after a
 * level, also with its word about a break.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { localDay } from '../../src/shared/play-time.js';
import { arrived, key, serveGame, solve } from './game.mjs';

const game = serveGame();
const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);

for (const viewport of [{ width: 375, height: 553 }, { width: 320, height: 460 }, { width: 568, height: 320 }]) {
  test(`all ten levels of a part are seen at ${viewport.width}x${viewport.height}`, { timeout: 90_000 }, async () => {
    const { context, page, problems } = await game.open(viewport, { solved: upTo(148) });
    await page.click(key('map'));
    await page.click(key('part-15'));
    await page.waitForSelector('.home-level.is-open');
    const hidden = await page.evaluate(() => {
      const field = document.querySelector('.home-field').getBoundingClientRect();
      return [...document.querySelectorAll('.home-level')].filter((button) => {
        const box = button.getBoundingClientRect();
        return box.top < field.top || box.bottom > field.bottom || box.height < 56;
      }).map((button) => button.dataset.key);
    });
    assert.deepEqual(hidden, []);
    assert.deepEqual(problems, []);
    await context.close();
  });
}

for (const id of [21, 200]) {
  test(`the card after level ${id} is whole on a phone on its side, with a break`, { timeout: 150_000 }, async () => {
    const { context, page, problems } = await game.open({ width: 568, height: 320 }, {
      solved: upTo(id - 1),
      parental: { breakEvery: 3, limitMin: 0 },
      playToday: { day: localDay(), seconds: 60, bonus: 0, levels: 2, sinceBreak: 2 },
    });
    await page.click(key('play'));
    await arrived(page, id);
    await solve(page, LEVELS[id - 1]);
    await page.waitForSelector('.play-card .play-rest');
    // The picture of the end of the journey comes after the card.
    await page.waitForTimeout(1500);
    const cut = await page.evaluate(() => {
      const card = document.querySelector('.play-card');
      const frame = card.getBoundingClientRect();
      return [...card.querySelectorAll('h2, button')].filter((node) => {
        const box = node.getBoundingClientRect();
        return box.top < frame.top || box.bottom > frame.bottom;
      }).map((node) => node.dataset.key ?? node.textContent);
    });
    assert.deepEqual(cut, []);
    assert.deepEqual(problems, []);
    await context.close();
  });
}
