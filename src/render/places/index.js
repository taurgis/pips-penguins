/**
 * @file The seven places of the journey. A place is a recipe for the kit (kit.js
 * says what it holds). To add one, write `<name>.js` as floe.js does and add it
 * to `PLACES`.
 */

import aurora from './aurora.js';
import bay from './bay.js';
import crystal from './crystal.js';
import floe from './floe.js';
import party from './party.js';
import slide from './slide.js';
import storm from './storm.js';

export { freeScenery, lightScene } from './kit.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').PlaceName} PlaceName */

/** @type {Record<PlaceName, Place>} */
const PLACES = {
  floe, slide, crystal, bay, aurora, storm, party,
};

/** @param {PlaceName} name @returns {Place} */
export const placeFor = (name) => PLACES[name];
