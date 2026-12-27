/**
 * @file How a guest of the colony is made: one creature of the engine
 * (`pips-engine/creatures/rig.js`, which says what a kind is), whose mesh is
 * named `guest`. It comes out of the sea, and what it does goes over straight.
 */

import { BLEND_S, createRigged as create, shaping } from 'pips-engine/creatures/rig.js';

/** @typedef {import('pips-engine/creatures/rig.js').Part} Part */
/** @typedef {import('pips-engine/creatures/rig.js').Moment} Moment */
/** @typedef {import('pips-engine/creatures/rig.js').Move} Move */
/** @typedef {import('pips-engine/creatures/rig.js').Kind} Kind */
/** @typedef {import('pips-engine/creatures/rig.js').Shape} Shape */

export { BLEND_S, shaping };

/**
 * @param {Kind} kind @param {Shape} shape
 * @returns {import('../../contracts.js').Guest}
 */
export const createRigged = (kind, shape) => /** @type {any} */ (create(kind, shape, { name: 'guest' }));
