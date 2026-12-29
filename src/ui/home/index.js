/**
 * @file The screens before a level: start, map and the colony. The screens and
 * the way back are pips-engine's; what is on them is here.
 */

import './home.css';
import 'pips-engine/ui/update/update.css';
import { createHome as createScreens } from 'pips-engine/ui/home/index.js';
import { registerMessages } from '../../i18n/index.js';
import { createColonyScreen } from './colony.js';
import { createMap } from './map.js';
import messages from './messages.js';
import { createStart } from './start.js';

registerMessages('home', messages);

/** @typedef {'start'|'map'|'colony'} ScreenName */

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').HomeCallbacks} callbacks
 * @param {{ colony?: import('./colony.js').ColonyScreen|null }} [screens] a test passes its own colony
 */
export function createHome(root, callbacks, { colony = createColonyScreen } = {}) {
  return createScreens(root, callbacks, { start: createStart, map: createMap, more: { name: 'colony', create: colony } });
}
