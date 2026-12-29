/**
 * A level that is still there after a reload, and taps that a child does not make as neatly as a
 * browser wants them. Chromium only.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/core/session.js';
import { LEVELS } from '../../src/levels/index.js';
import { LATEST_MS, QUIET_MS } from 'pips-engine/ui/play/settle.js';
import { arrived, fromPenguin, key, LANDSCAPE, PORTRAIT, serveGame, solve, tapSwap } from './game.mjs';

const game = serveGame();
/** A small tablet upright. */
const TABLET = { width: 768, height: 1024 };
const upto = (n) => Array.from({ length: n }, (_, i) => i + 1);
const halfway = (page) => page.evaluate(() => JSON.parse(window.localStorage.getItem('pip-penguins.v1')).data.halfway);

const middle = async (page, selector) => {
  const box = await page.locator(selector).first().boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

test('a half-played level is still there after a reload', { timeout: 300_000 }, async () => {
  const level = LEVELS.find((candidate) => candidate.id > 10 && !candidate.pip && candidate.plan.length >= 2);
  const { context, page, problems } = await game.open(PORTRAIT, { solved: upto(level.id - 1) });
  await page.click(key('play'));
  await arrived(page, level.id);
  const move = fromPenguin(createSession(level), level.plan[0]);
  await tapSwap(page, move);
  await arrived(page, level.id);
  const stored = await halfway(page);
  assert.deepEqual(stored.made, [{ a: Math.min(move.a, move.b), b: Math.max(move.a, move.b) }]);

  await page.reload();
  await page.waitForFunction(() => window.__pip);
  await page.click(key('play'));
  await arrived(page, level.id);
  // The buttons of a level that has just come wait a moment (pips-engine, ui/play/settle.js).
  await page.waitForSelector(`${key('undo')}:not([aria-disabled])`);
  assert.equal(await page.locator(key('undo')).isDisabled(), false, 'it goes on where it was');
  assert.deepEqual(await halfway(page), stored);
  await page.click(key('undo'));
  await arrived(page, level.id);
  await page.waitForFunction(() => document.querySelector('[data-key="undo"]').disabled);
  assert.equal(await halfway(page), null, 'nothing is left to keep');
  assert.deepEqual(problems, []);
  await context.close();
});

/** A finger that slides `by` pixels sideways while it taps. */
async function slidTap(page, selector, by) {
  const { x, y } = await middle(page, selector);
  const cdp = await page.context().newCDPSession(page);
  const send = (type, dx) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: dx === null ? [] : [{ x: x + dx, y }] });
  await send('touchStart', -by / 2);
  await send('touchMove', 0);
  await send('touchMove', by / 2);
  await send('touchEnd', null);
}

test('a tap on a button that slides a little still counts', { timeout: 180_000 }, async () => {
  const { context, page, problems } = await game.open(TABLET, { solved: upto(12) });
  await page.waitForSelector(key('play'));
  await slidTap(page, key('play'), 22);
  await arrived(page, 13);
  assert.deepEqual(problems, []);
  await context.close();
});

/** Three taps on one spot, as fast as a child drums: sent at once, so that a slow machine cannot
 * spread them out. */
async function drum(page, selector) {
  const at = await middle(page, selector);
  const cdp = await page.context().newCDPSession(page);
  const now = Date.now() / 1000;
  await Promise.all([0, 0.12, 0.24].flatMap((after) => [
    cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at], timestamp: now + after }),
    cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: now + after + 0.03 }),
  ]));
  await page.waitForTimeout(1000);
}

test('quick taps on Home do not press what has just come in its place', { timeout: 180_000 }, async () => {
  for (const viewport of [PORTRAIT, LANDSCAPE, TABLET]) {
    const { context, page, problems } = await game.open(viewport, { solved: upto(12) });
    await page.click(key('play'));
    await arrived(page, 13);
    await drum(page, key('home'));
    await page.waitForSelector(key('play'));
    assert.equal(await page.locator('dialog[open], [role="dialog"]').count(), 0, `nothing came up at ${viewport.width}`);
    assert.equal(await page.evaluate(() => window.__pip.level()), null, `still on the start screen at ${viewport.width}`);
    assert.deepEqual(problems, []);
    await context.close();
  }
});

test('a child who taps on after the last swap still sees the card', { timeout: 300_000 }, async () => {
  const level = LEVELS[0];
  const { context, page, problems } = await game.open(PORTRAIT);
  // What the page hears: when Next came, when fingers landed and which tap on it got through.
  await page.evaluate(() => {
    const heard = { shown: 0, fingers: /** @type {number[]} */ ([]), pressed: 0 };
    Object.assign(window, { heard });
    addEventListener('pointerdown', (event) => heard.fingers.push(event.timeStamp), true);
    document.addEventListener('click', (event) => {
      if (/** @type {Element} */ (event.target).closest('[data-key="next"]')) heard.pressed = heard.fingers.length;
    });
    new MutationObserver(() => {
      heard.shown ||= document.querySelector('[data-key="next"]') ? performance.now() : 0;
    }).observe(document, { childList: true, subtree: true });
  });
  await page.click(key('play'));
  await solve(page, level);
  // The finger goes on, five times a second: on the sea first, then where Next has come.
  const drumOn = async (at) => {
    await page.touchscreen.tap(at.x, at.y);
    await page.waitForTimeout(200);
  };
  while (!(await page.$(key('next')))) await drumOn({ x: PORTRAIT.width / 2, y: PORTRAIT.height / 2 });
  const at = await middle(page, key('next'));
  for (let i = 0; i < 60 && await page.evaluate(() => window.__pip.level()) === level.id; i += 1) await drumOn(at);
  await arrived(page, level.id + 1);
  const { shown, fingers, pressed } = await page.evaluate(() => /** @type {any} */ (window).heard);
  const [before, tap] = fingers.slice(pressed - 2, pressed);
  // However slow the machine: Next answered only to a tap after a pause, or once it had waited long.
  assert.ok(tap - before >= QUIET_MS - 20 || tap - shown >= LATEST_MS - 50,
    `Next answered ${Math.round(tap - shown)} ms after it came, ${Math.round(tap - before)} ms after the tap before`);
  assert.deepEqual(problems, []);
  await context.close();
});
