/**
 * What the browser tests share: the built game on a fresh device, a save that
 * is prepared, and a finger. Buttons are found by their `data-key`. Set
 * PIP_SHOTS to a folder to get a picture of the steps that ask for one, and
 * PIP_CHROMIUM to use a browser that is there already.
 */
import { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { createSession } from '../../src/core/session.js';
import { exportSave } from '../../src/platform/store.js';

const SHOTS = process.env.PIP_SHOTS;
export const PORTRAIT = { width: 375, height: 667 };
export const LANDSCAPE = { width: 1024, height: 768 };

/**
 * The device says that its screen is a tablet's, also after the window changes size
 * (Playwright then makes the screen as large as the window). A low, wide window of this
 * screen is a tablet with the browser's bars; a phone on its side waits (turn.e2e.mjs).
 *
 * @param {import('playwright').BrowserContext} context
 */
export const onATablet = (context) => context.addInitScript(() => {
  Object.defineProperty(window.screen, 'width', { get: () => 768 });
  Object.defineProperty(window.screen, 'height', { get: () => 1024 });
});

/** The server and the browser for the tests of one file. */
export function serveGame() {
  const game = { url: '', open: null };
  let server;
  let browser;

  before(async () => {
    server = await preview({ preview: { port: 4174, strictPort: false } });
    game.url = server.resolvedUrls.local[0];
    browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  });
  after(async () => {
    await browser?.close();
    await server?.close();
  });

  /**
   * A fresh device, with a record of anything that went wrong.
   * @param {{ width: number, height: number }} viewport @param {object} [save] what it kept from before
   * @param {import('playwright').BrowserContextOptions} [options] more about the device
   */
  game.open = async (viewport, save, options) => {
    const context = await browser.newContext({ viewport, hasTouch: true, locale: 'nl-NL', ...options });
    if (viewport.width > viewport.height && viewport.height < 600) await onATablet(context);
    await context.addInitScript((text) => {
      window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
      // Only the first time: a reload has to find what the game stored itself.
      if (text && !window.localStorage.getItem('pip-penguins.v1')) window.localStorage.setItem('pip-penguins.v1', text);
    }, save ? exportSave({ soundChosen: true, muted: true, ...save }) : null);
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('request', (request) => {
      if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(game.url).origin) {
        problems.push(`request to another host: ${request.url()}`);
      }
    });
    await page.goto(game.url);
    await page.waitForFunction(() => window.__pip);
    return { context, page, problems };
  };
  return game;
}

export const shot = (page, name) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null);

export const key = (name) => `[data-key="${name}"]`;

/** The numbers of the levels that are solved, as the game stored them. */
export const solved = (page) => page.evaluate(() => JSON.parse(window.localStorage.getItem('pip-penguins.v1')).data.solved);

/**
 * The level is on the screen and nothing moves. A long chain lasts twelve seconds, and a runner that draws
 * without a graphics card can take more than twice that: the limit only catches a board that hangs.
 */
export const arrived = (page, id) => page.waitForFunction(
  (level) => window.__pip.level() === level && !window.__pip.busy(), id, { timeout: 90_000 });

/** The card, which comes after the last turn and the party: as slow as `arrived` on such a runner. */
export const card = (page, selector = '.play-card:not([hidden])') => page.waitForSelector(selector, { timeout: 90_000 });

/** Where a spot is on the screen, with nothing in front of it. */
async function spotAt(page, spot) {
  const at = await page.evaluate((target) => window.__pip.screenOf(target), { spot });
  const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, at);
  assert.equal(under, 'scene', `spot ${spot} is covered or off the screen`);
  return at;
}

/** Two taps on the two spots of a swap. @param {{ a: number, b: number }} move */
export async function tapSwap(page, { a, b }) {
  for (const spot of [a, b]) {
    const at = await spotAt(page, spot);
    await page.touchscreen.tap(at.x, at.y);
  }
}

/** A finger that pushes one penguin to the other. @param {{ a: number, b: number }} move */
export async function swipeSwap(page, { a, b }) {
  const [from, to] = [await spotAt(page, a), await spotAt(page, b)];
  const finger = await page.context().newCDPSession(page);
  const send = (type, point) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] });
  await send('touchStart', from);
  for (let k = 1; k <= 5; k += 1) {
    await send('touchMove', { x: from.x + (to.x - from.x) * (k / 5), y: from.y + (to.y - from.y) * (k / 5) });
  }
  await send('touchEnd');
  await finger.detach();
}

/** A move as a child makes it: from a penguin to the other spot. A plan may name the empty spot first.
 * @param {import('../../src/contracts.js').Session} session */
export function fromPenguin(session, { a, b }) {
  return session.state.spots[a] === null ? { a: b, b: a } : { a, b };
}

/** The first swap, penguin first, after which the level cannot be won any more.
 * @param {import('../../src/contracts.js').Level} level */
export function deadEnd(level) {
  const session = createSession(level);
  const width = level.rows[0].length;
  for (let a = 0; a < session.state.spots.length; a += 1) {
    for (const b of [a + 1, a + width]) {
      if (b >= session.state.spots.length || !session.peek(a, b).ok) continue;
      const move = fromPenguin(session, { a, b });
      session.play({ a, b });
      while (!session.look(1000));
      const lost = session.hopeless === true;
      session.undo();
      if (lost) return move;
    }
  }
  return null;
}

/** A tap on where Pip wants to be: his other floe, with the paw prints on it.
 * @param {import('playwright').Page} page @param {string} side */
async function walkTo(page, side) {
  const at = await page.evaluate((pip) => window.__pip.screenOf({ pip }), side);
  const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, at);
  assert.equal(under, 'scene', `Pip's ${side} floe is covered or off the screen`);
  await page.touchscreen.tap(at.x, at.y);
}

/** Play the shortest way of a level, with Pip walking where the plan says.
 * @param {import('playwright').Page} page @param {import('../../src/contracts.js').Level} level
 * @param {typeof tapSwap} [how] */
export async function solve(page, level, how = tapSwap) {
  const session = createSession(level);
  for (const move of level.plan) {
    await arrived(page, level.id);
    if (move.pip && move.pip !== session.state.pip) {
      await walkTo(page, move.pip);
      session.walk(move.pip);
    }
    await how(page, fromPenguin(session, move));
    session.play(move);
  }
}
