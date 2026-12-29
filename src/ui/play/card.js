/**
 * @file The card after a solved level, from pips-engine (`ui/play/card.js`): low
 * and quick, with one large Next, a small Again and, when there is one, the other
 * open level. A break or a used-up day adds its words. Pip's line has a class of
 * its own here, so that a low phone can leave it out beside a word about a break.
 */

import 'pips-engine/ui/play/card.css';
import './card.css';
import { createCard as engineCard } from 'pips-engine/ui/play/card.js';

/** @typedef {Parameters<import('../../contracts.js').PlayUi['solved']>[0]} Result */
/** `title` is the heading, `line` what Pip says about this level, both already translated.
 *  `picture` stands between them. */
/** @typedef {import('pips-engine/ui/play/card.js').Words} Words */
/** `primary` takes the focus. `dispose` runs when the card goes. `say` and `mood`: what Pip says
 *  aloud with it, when that is not the line or the title. */
/** @typedef {{ node: HTMLElement, primary: HTMLElement, say?: string,
 *              mood?: import('../../contracts.js').PipMood, dispose?(): void }} Card */

/**
 * @param {Result} result
 * @param {Words} words
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @returns {Card}
 */
export function createCard(result, words, callbacks) {
  return engineCard(result, words, callbacks, { lineClass: 'play-pip-line' });
}
