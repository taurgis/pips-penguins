/**
 * Pip's words never lie over a hat: the real style sheet and the real camera, on
 * small phones, for every level. A hat is what tells who belongs together.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera } from 'three';
import { LEVELS } from '../../src/levels/index.js';
import { createFit } from '../../src/render/scene/fit.js';
import { planOf, spotAt } from '../../src/shared/floe.js';
import { arrived, key, serveGame } from './game.mjs';

const game = serveGame();
/** As high as a penguin with its hat reaches. */
const HAT = 1.2;
/** The longest line Pip has in any language on these screens: two lines. */
const LONG = 'Zo lukt het niet meer. Eén stap terug!';

/** For every level, how far under the top of the screen the highest hat of the back row is. */
function hatTops(width, height, insets) {
  const engine = /** @type {any} */ ({
    camera: new PerspectiveCamera(22, 1, 1, 200), canvas: { getBoundingClientRect: () => ({ left: 0, top: 0 }) }, width, height,
  });
  const fit = createFit(engine);
  fit.setInsets(insets);
  return LEVELS.map((level) => {
    fit.frame(planOf(level));
    const back = Array.from({ length: level.rows[0].length }, (_, spot) => spotAt(level, spot));
    return { id: level.id, top: Math.min(...back.map(([x, z]) => fit.toScreen(x, HAT, z).y)) };
  });
}

for (const [width, height] of [[375, 553], [320, 460], [320, 568], [375, 667]]) {
  test(`two lines of Pip stay above every hat at ${width}x${height}`, { timeout: 90_000 }, async () => {
    const { context, page, problems } = await game.open({ width, height }, { solved: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
    await page.click(key('play'));
    await arrived(page, 10);
    const found = await page.evaluate(async (text) => {
      await document.fonts.ready;
      const bubble = /** @type {HTMLElement} */ (document.querySelector('.play-bubble'));
      bubble.hidden = false;
      bubble.querySelector('.play-line-text').textContent = text;
      // The room the game keeps free, as ui/base/layout.js reads it.
      const probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;visibility:hidden;padding:var(--hud-top) var(--hud-side) var(--hud-bottom)';
      document.body.append(probe);
      const { paddingTop, paddingBottom, paddingLeft } = window.getComputedStyle(probe);
      probe.remove();
      return {
        bubble: bubble.getBoundingClientRect().bottom,
        insets: { top: parseFloat(paddingTop), bottom: parseFloat(paddingBottom), left: parseFloat(paddingLeft), right: parseFloat(paddingLeft) },
      };
    }, LONG);
    const covered = hatTops(width, height, found.insets).filter(({ top }) => top < found.bubble);
    assert.deepEqual(covered.map(({ id }) => id), [], `levels with a hat under the bubble (bottom ${found.bubble})`);
    assert.deepEqual(problems, []);
    await context.close();
  });
}
