/**
 * What children's hands do by accident: two fingers on two buttons, more taps
 * where Next was, a hand that rests on the sea. Sent to the browser as real
 * touches, which a unit test cannot do.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, PORTRAIT, serveGame, solve } from './game.mjs';
import { answerGate } from './gate.mjs';

const game = serveGame();
/** A small tablet upright. */
const TABLET = { width: 768, height: 1024 };

/** The CDP channel that sends any number of fingers. */
async function hands(page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type, touchPoints = []) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  /** Two fingers that start at two points and move apart (`grow` over 1) or together. */
  const pinch = async (a, b, grow) => {
    const size = page.viewportSize();
    const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const inside = (v, most) => Math.max(2, Math.min(most - 2, v));
    const at = (t) => [a, b].map((point, id) => ({
      id, x: inside(middle.x + (point.x - middle.x) * t, size.width), y: inside(middle.y + (point.y - middle.y) * t, size.height),
    }));
    await send('touchStart', at(1));
    for (let k = 1; k <= 10; k += 1) {
      await send('touchMove', at(1 + (grow - 1) * (k / 10)));
      await page.waitForTimeout(20);
    }
    await send('touchEnd');
    await page.waitForTimeout(500);
  };
  return { send, pinch };
}

const scale = (page) => page.evaluate(() => window.visualViewport.scale);

const middleOf = async (page, name) => {
  const box = await page.locator(key(name)).boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

for (const viewport of [PORTRAIT, TABLET]) {
  test(`two fingers on two buttons do not zoom, at ${viewport.width}x${viewport.height}`, { timeout: 90_000 }, async () => {
    const { context, page, problems } = await game.open(viewport, { solved: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
    const { pinch } = await hands(page);
    await page.waitForSelector(key('play'));
    // The start screen: a button and the screen behind it.
    await pinch(await middleOf(page, 'settings'), await middleOf(page, 'play'), 3);
    assert.equal(await scale(page), 1, 'the start screen is not zoomed');
    await page.click(key('play'));
    await arrived(page, 10);
    await pinch(await middleOf(page, 'restart'), await middleOf(page, 'help'), 3);
    assert.equal(await scale(page), 1, 'the level is not zoomed');
    assert.deepEqual(problems, []);
    await context.close();
  });
}

test('a child\u2019s dialog takes no zoom, the grown-ups corner does, and the board pinches back', { timeout: 90_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT, { solved: [1, 2] });
  const { pinch } = await hands(page);
  await page.click(key('settings'));
  await page.waitForSelector('.modal-card');
  const apart = () => pinch({ x: 100, y: 250 }, { x: 270, y: 430 }, 2);
  await apart();
  assert.equal(await scale(page), 1, 'the settings are not zoomed');
  await page.click(key('grownups'));
  await answerGate(page);
  await page.waitForSelector('.modal-card[data-grownup]');
  await apart();
  assert.ok(await scale(page) > 1.2, 'the corner zooms');
  await page.locator('.modal-close').dispatchEvent('click');
  await page.locator(key('play')).dispatchEvent('click');
  await arrived(page, 3);
  // Two fingers moving together on the board.
  await pinch({ x: 50, y: 150 }, { x: 320, y: 500 }, 0.2);
  assert.ok(await scale(page) <= 1.01, 'back to the whole page');
  assert.deepEqual(problems, []);
  await context.close();
});

test('the settings still scroll with a finger', { timeout: 90_000 }, async () => {
  const { context, page, problems } = await game.open({ width: 320, height: 460 });
  const { send } = await hands(page);
  await page.click(key('settings'));
  await page.waitForSelector('.modal-card');
  const scrolls = await page.locator('.modal-card').evaluate((card) => card.scrollHeight > card.clientHeight);
  assert.ok(scrolls, 'there is something to scroll');
  await send('touchStart', [{ x: 60, y: 380 }]);
  for (let y = 360; y >= 100; y -= 20) await send('touchMove', [{ x: 60, y }]);
  await send('touchEnd');
  await page.waitForFunction(() => document.querySelector('.modal-card').scrollTop > 0);
  assert.deepEqual(problems, []);
  await context.close();
});

test('taps that come after Next, or with the card, touch nothing', { timeout: 120_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT, { solved: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
  await page.click(key('play'));
  await solve(page, LEVELS[9]);
  // A tap that is already on its way when the card appears.
  await page.waitForFunction(() => {
    const next = document.querySelector('.play-card [data-key="next"]');
    next?.dispatchEvent(new window.MouseEvent('click', { bubbles: true, detail: 1 }));
    return Boolean(next);
  });
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__pip.level()), 10, 'the card is still there');
  await page.waitForTimeout(600);
  const at = await middleOf(page, 'next');
  // Four taps in the same place: the last three land where Help of the next level is.
  for (let i = 0; i < 4; i += 1) {
    await page.touchscreen.tap(at.x, at.y);
    await page.waitForTimeout(120);
  }
  await arrived(page, 11);
  await page.waitForTimeout(1500);
  assert.ok(await page.locator(key('undo')).isDisabled(), 'Pip has made no move');
  // Once it has settled Help works as ever.
  await page.click(key('help'));
  await page.waitForSelector('.play-bubble:not([hidden])');
  assert.deepEqual(problems, []);
  await context.close();
});

test('a hand that rests on the sea does not keep a finger from swapping', { timeout: 90_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT, { solved: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
  const { send } = await hands(page);
  await page.click(key('play'));
  await arrived(page, 10);
  const [move] = LEVELS[9].plan;
  const [from, to] = await page.evaluate((spots) => spots.map((spot) => window.__pip.screenOf({ spot })), [move.a, move.b]);
  // The palm: low on the screen, beside the buttons, on the sea.
  const palm = { x: 8, y: 540, id: 0 };
  assert.equal(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, palm), 'scene');
  const along = (k) => ({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, id: 1 });
  await send('touchStart', [palm]);
  await send('touchStart', [palm, along(0)]);
  for (let k = 1; k <= 5; k += 1) await send('touchMove', [palm, along(k / 5)]);
  await send('touchEnd', [palm]);
  await send('touchEnd');
  await page.waitForFunction(() => !document.querySelector('[data-key="undo"]').disabled);
  assert.deepEqual(problems, []);
  await context.close();
});
