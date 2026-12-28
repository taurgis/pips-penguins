/**
 * @file The map: one winding way over the ice, through the places of the journey.
 * Every part of ten that can be played has a flag on a floe, flying when all of it
 * is solved. The way, the stops and the levels behind them are the engine's
 * (`ui/walk/map.js`); here is what is of this game.
 * Each stretch wears the picture of its place, made by `npm run map` of
 * pips-engine from tools/map-scenes.js.
 */

import 'pips-engine/ui/walk/walk.css';
import 'pips-engine/ui/walk/map.css';
import './places/places.css';
import './map.css';
import { createMap as createWalk } from 'pips-engine/ui/walk/map.js';
import { t } from '../../i18n/index.js';
import { partOf } from '../../shared/campaign.js';
import { flagFloe, penguinSign } from './art.js';
import { partsOf, waitingLevel } from './progress.js';

/**
 * @param {Object} deps
 * @param {import('../../contracts.js').HomeCallbacks} deps.callbacks
 * @param {HTMLElement} deps.back the button to the screen before
 */
export function createMap({ callbacks, back }) {
  const { levels, solved, newest } = callbacks.getState();
  const next = waitingLevel(levels, solved);
  return createWalk({
    back,
    parts: partsOf(levels, solved),
    here: next === null ? null : partOf(next),
    fresh: newest && 'part' in newest ? newest.part : null,
    words: {
      title: t('home.mapTitle'),
      place: (place) => t(`home.place.${place}`),
      levels: (range) => t('home.levels', range),
      level: (number) => t('home.level', { number }),
      done: (number) => t('home.levelDone', { number }),
    },
    layers: ['edge', 'snow', 'middle'],
    stop: flagFloe,
    sign: penguinSign,
    onPlay: (id) => callbacks.onPlay(id),
    onLayer: callbacks.onLayer,
    onStop: () => callbacks.onSfx('button'),
    // On a low screen the level that waits may stand under the edge.
    bringIn: 'nearest',
  });
}
