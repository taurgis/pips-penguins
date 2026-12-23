/**
 * @file Who lives in Pip's colony: one file for each species, and one line in
 * `KINDS`. How one is made: rig.js; a penguin: bird.js and stance.js
 * (docs/architecture.md, "A guest"). A guest that is not made yet cannot be seen.
 */

import { Group } from 'three';
import { DETAIL } from '../engine/geo.js';
import { gentoo } from './gentoo.js';
import { createRigged, glue } from './rig.js';

/** @typedef {import('../../contracts.js').GuestName} GuestName */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** @type {Record<string, import('./rig.js').Kind>} */
export const KINDS = {
  gentoo,
};

/** Shapes made ahead and not yet asked for: at most one of each. */
const ahead = new Map();

/**
 * @param {GuestName} name @param {{ preset?: QualityPreset }} [options]
 * @returns {import('../../contracts.js').Guest}
 */
export function createGuest(name, { preset = 'balanced' } = {}) {
  const kind = KINDS[name];
  if (!kind) return { object: new Group(), long: 1, sounds: [], pose() {}, dispose() {} };
  const key = `${name} ${preset}`;
  const shape = ahead.get(key) ?? glue(kind.build(DETAIL[preset], preset));
  ahead.delete(key);
  return createRigged(kind, shape);
}

/** What can be made ahead for a guest, in steps of one picture each: its parts, then the glue.
 * @param {GuestName} name @param {QualityPreset} [preset]
 * @returns {(() => void)[]} */
export function guestSteps(name, preset = 'balanced') {
  const kind = KINDS[name];
  const key = `${name} ${preset}`;
  if (!kind || ahead.has(key)) return [];
  let parts = null;
  return [
    () => { parts = kind.build(DETAIL[preset], preset); },
    () => { ahead.set(key, glue(parts ?? kind.build(DETAIL[preset], preset))); },
  ];
}
