/**
 * @file Pictures of the game itself: the ones a browser shows before it installs
 * the game (`screenshots` in the manifest, vite.config.js) and the strip in the
 * README. Builds the game and plays it in a browser, so they show it as it is.
 * The idea comes from Pip's Fireflies.
 */
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { picture, strip, withGame, writePicture } from 'pips-engine/brand/pictures.mjs';
import { LEVELS } from '../../src/levels/index.js';
import { exportSave } from '../../src/platform/store.js';
import { arrived, fromPenguin, key, solve } from '../../tests/e2e/game.mjs';
import { createSession } from '../../src/core/session.js';

const UPRIGHT = { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 };
const WIDE = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 };
/** The README shows its five side by side, so they are small. */
const SMALL = { viewport: { width: 375, height: 667 }, deviceScaleFactor: 2 };

const openMap = (page) => page.click(key('map'));
const openIsland = (page) => page.click(key('colony'));

/** Play, and a finger holds the first penguin of the level's plan most of the way, without letting go. */
const held = (id) => async (page) => {
  await page.click(key('play'));
  await arrived(page, id);
  const { a, b } = fromPenguin(createSession(LEVELS[id - 1]), LEVELS[id - 1].plan[0]);
  const [from, to] = await page.evaluate((spots) => spots.map((spot) => window.__pip.screenOf({ spot })), [a, b]);
  const finger = await page.context().newCDPSession(page);
  const send = (type, point) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: [point] });
  await send('touchStart', from);
  for (const k of [0.3, 0.6, 0.8]) await send('touchMove', { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k });
};

/** Play, and the whole level is solved: everybody swims round the floe behind the card. */
const swimming = (id) => async (page) => {
  await page.click(key('play'));
  await arrived(page, id);
  await solve(page, LEVELS[id - 1]);
  await page.waitForSelector('.play-card:not([hidden])', { timeout: 90_000 });
};

/** `next`: everything before this level is solved, so that Play opens it. */
const SHOTS = [
  { file: 'screenshots/level-upright.jpg', screen: UPRIGHT, next: 53, go: held(53) },
  { file: 'screenshots/start-upright.jpg', screen: UPRIGHT, next: 111 },
  { file: 'screenshots/level-wide.jpg', screen: WIDE, next: 91, go: held(91) },
  { file: 'screenshots/island-wide.jpg', screen: WIDE, next: 141, go: openIsland },
];
const STRIP = [
  { next: 111 },
  { next: 11, go: held(11) },
  { next: 171, go: swimming(171) },
  { next: 141, go: openIsland },
  { next: 156, go: openMap },
];

/** A picture of the game for a child that is at level `next`. */
const take = (browser, url, { screen, next, go }) => picture(browser, url, {
  screen, go, saveKey: 'pip-penguins.v1',
  save: exportSave({ solved: LEVELS.filter((level) => level.id < next).map((level) => level.id), soundChosen: true, quality: 'high' }),
});

/** @param {string} root the folder of the game @returns {Promise<number>} pictures for the manifest */
export async function takeScreenshots(root) {
  const inPublic = join(root, 'public');
  await withGame(root, async (browser, url) => {
    rmSync(join(inPublic, 'screenshots'), { recursive: true, force: true });
    mkdirSync(join(inPublic, 'screenshots'));
    for (const shot of SHOTS) writePicture(join(inPublic, shot.file), await take(browser, url, shot));
    const pictures = [];
    for (const shot of STRIP) pictures.push(await take(browser, url, { screen: SMALL, ...shot }));
    await strip(browser, pictures, join(root, 'docs/pictures/screens.jpg'), '#2f6ea5');
  });
  return SHOTS.length;
}
