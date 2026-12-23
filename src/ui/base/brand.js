/**
 * @file The drawing of the game on a screen: Pip with a penguin. index.html holds
 * it once (`npm run images` writes it there, from tools/brand/art.mjs); this only
 * points at it.
 */

import './brand.css';

const SVG = 'http://www.w3.org/2000/svg';

/** The part of the drawing that is filled, as in tools/brand/art.mjs. */
export const BOXES = { pip: '8 0 124 124' };

/** @param {string} box @param {string[]} ids @param {string} className */
function drawing(box, ids, className) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', box);
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.append(...ids.map((id) => {
    const use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', `#${id}`);
    return use;
  }));
  return svg;
}

/** Pip and the penguin, as on the app icon. */
export const pipEmblem = () => drawing(BOXES.pip, ['pip-emblem'], 'brand-emblem');
