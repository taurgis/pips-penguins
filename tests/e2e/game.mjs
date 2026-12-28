/**
 * What the browser tests share: the built game on a fresh device and a finger.
 * The server, the device and the fake tablet are pips-engine's test kit; how a
 * level is played is this game's. Set PIP_SHOTS to a folder to get a picture of
 * the steps that ask for one, and PIP_CHROMIUM to use a browser that is there
 * already.
 */
import assert from 'node:assert/strict';
import { serveGame as serve } from 'pips-engine/testing/browser/game.mjs';
import { createSession } from '../../src/core/session.js';
import { exportSave } from '../../src/platform/store.js';

export { key, LANDSCAPE, onATablet, PORTRAIT, shot } from 'pips-engine/testing/browser/game.mjs';

/** The server and the browser for the tests of one file. */
export const serveGame = () => serve({ saveKey: 'pip-penguins.v1', exportSave });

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
