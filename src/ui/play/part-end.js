/**
 * @file What the lasting rewards look like. For now the end of a part is the
 * ordinary card with its guest on it, and a treasure the ordinary card. Package
 * R1 makes the calm card with "Done for now" and "On we go" and the treasures
 * (docs/plan.md, docs/design.md sections 8 and 9).
 */

import { el } from '../base/dom.js';
import { createCard } from './card.js';

/**
 * @param {import('./card.js').Result} result
 * @param {import('./card.js').Words} words
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @returns {import('./card.js').Card | null} null for the ordinary card
 */
export function createPartEnd(result, words, callbacks) {
  const { earned } = result;
  if (!earned || !('part' in earned) || !callbacks.showPart) return null;
  const picture = el('div', { class: 'play-picture', 'aria-hidden': 'true' });
  const card = createCard(result, { ...words, picture }, callbacks);
  let stop = null;
  let gone = false;
  // The picture needs its place on the page first.
  queueMicrotask(() => {
    if (!gone) stop = callbacks.showPart(picture, earned.part);
  });
  return Object.assign(card, {
    dispose() {
      gone = true;
      stop?.();
      stop = null;
    },
  });
}
