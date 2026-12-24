/**
 * @file Pictures of the game itself: the ones a browser shows before it installs
 * the game (`screenshots` in the manifest, vite.config.js) and the strip in the
 * README. Builds the game and plays it in a browser, so they show it as it is.
 * The idea comes from Pip's Fireflies.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';
import { build, preview } from 'vite';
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

/** @returns {Promise<Buffer>} a picture of the game for a child that is at level `next` */
async function take(browser, url, { screen, next, go }) {
  const context = await browser.newContext({ ...screen, hasTouch: true, locale: 'en-GB' });
  const solved = LEVELS.filter((level) => level.id < next).map((level) => level.id);
  await context.addInitScript((text) => {
    window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
    window.localStorage.setItem('pip-penguins.v1', text);
  }, exportSave({ solved, soundChosen: true, quality: 'high' }));
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForFunction(() => window.__pip);
  await go?.(page);
  // The figures arrive, the floe settles and the card is up.
  await page.waitForTimeout(8000);
  const picture = await page.screenshot({ type: 'jpeg', quality: 85 });
  await context.close();
  return picture;
}

/** Five phone screens in one picture. */
async function strip(browser, pictures, file) {
  const width = 300;
  const page = await browser.newPage({ viewport: { width: pictures.length * (width + 16) + 16, height: 100 } });
  const images = pictures.map((picture) => `<img style="width:100%;border-radius:14px" src="data:image/jpeg;base64,${picture.toString('base64')}">`);
  await page.setContent(`<body style="margin:16px;background:#2f6ea5;display:grid;grid-template-columns:repeat(${pictures.length},${width}px);gap:16px">${images.join('')}</body>`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 82, fullPage: true });
  await page.close();
}

/** @param {string} root the folder of the game @returns {Promise<number>} pictures for the manifest */
export async function takeScreenshots(root) {
  await build({ root, logLevel: 'warn' });
  const server = await preview({ root, preview: { port: 4178, strictPort: false } });
  const url = server.resolvedUrls.local[0];
  const browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  const inPublic = join(root, 'public');
  rmSync(join(inPublic, 'screenshots'), { recursive: true, force: true });
  mkdirSync(join(inPublic, 'screenshots'));
  try {
    for (const shot of SHOTS) writeFileSync(join(inPublic, shot.file), await take(browser, url, shot));
    const pictures = [];
    for (const shot of STRIP) pictures.push(await take(browser, url, { screen: SMALL, ...shot }));
    const file = join(root, 'docs/pictures/screens.jpg');
    mkdirSync(dirname(file), { recursive: true });
    await strip(browser, pictures, file);
  } finally {
    await browser.close();
    await server.close();
  }
  return SHOTS.length;
}
