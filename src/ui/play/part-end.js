/**
 * @file What the two lasting rewards look like, instead of the ordinary card
 * (docs/design.md sections 8 and 9), with pips-engine's `ui/play/part-end.js`. A
 * finished part of ten: a calm card on which its guest climbs on to the island.
 * The last part to be finished ends the journey: the whole colony is on it. A
 * treasure: the ordinary card with the treasure and what the child did. Null
 * gives the ordinary card (`card.js`).
 */

import './part-end.css';
import { createPartEnd as engineEnd } from 'pips-engine/ui/play/part-end.js';
import { t } from '../../i18n/index.js';
import { guestOfPart } from '../../shared/guests.js';
import { didLine, guestName } from '../base/colony-words.js';
import { treasureArt } from '../base/treasure-art.js';
import { createCard } from './card.js';

/**
 * @param {import('./card.js').Result} result
 * @param {import('./card.js').Words} words
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @returns {import('./card.js').Card | null}
 */
export function createPartEnd(result, words, callbacks) {
  return engineEnd(result, words, callbacks, {
    card: (got, said) => createCard(got, said, callbacks),
    treasure: (feat) => ({ title: t('colony.treasure'), line: didLine(feat), picture: treasureArt(feat) }),
    part: (part, end) => ({
      title: t(end ? 'play.allDone' : 'colony.newHere'),
      line: end ? t('colony.everyone') : guestName(guestOfPart(part)?.name ?? 'gentoo'),
    }),
    ways: () => ({ done: t('colony.done'), on: t('colony.on') }),
    lineClass: 'play-pip-line',
  });
}
