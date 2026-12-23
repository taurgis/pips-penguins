/**
 * @file The seven places of the journey. A place is a recipe for the kit (kit.js
 * says what it holds). To add one, write `<name>.js` as floe.js does and add it
 * to `PLACES`. Packages G2 to G4 make the other six; one that is not made yet
 * looks like the sunny floe in the colour of its own sea.
 */

import aurora from './aurora.js';
import bay from './bay.js';
import floe, { ICE, SUNLIGHT } from './floe.js';
import { createPlace } from './kit.js';
import party from './party.js';
import storm from './storm.js';

export { freeScenery, lightScene } from './kit.js';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').PlaceName} PlaceName */

/** @type {Partial<Record<PlaceName, Place>>} */
const PLACES = { floe, bay, aurora, storm, party };

/** The seas of the places that are not made yet: far and near. */
const SEAS = {
  slide: [0x3c8ec4, 0x8fd0ea], crystal: [0x14306a, 0x3467a8],
};

/** @type {Map<PlaceName, Place>} */
const soon = new Map();

/** A name without a place of its own looks like the sunny floe in its own sea. @param {PlaceName} name @returns {Place} */
export function placeFor(name) {
  const made = PLACES[name];
  if (made) return made;
  let place = soon.get(name);
  if (!place) {
    const [deep, shallow] = SEAS[name] ?? [floe.sea.deep, floe.sea.shallow];
    place = createPlace({
      name,
      sea: { deep, shallow, light: 0xffffff },
      light: SUNLIGHT,
      ice: ICE,
      far: [],
    });
    soon.set(name, place);
  }
  return place;
}
