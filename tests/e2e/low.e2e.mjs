/** What low screens show without scrolling: all ten levels of a part. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { key, serveGame } from './game.mjs';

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
