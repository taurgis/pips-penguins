/**
 * @file Who lives in Pip's colony: one file for each species, and one line in
 * `KINDS`. How one is made: rig.js; a penguin: bird.js and stance.js
 * (docs/architecture.md, "A guest"). A guest that is not made yet cannot be seen.
 */

import { Group } from 'three';
import { DETAIL } from '../engine/geo.js';
import { adelie } from './adelie.js';
import { african } from './african.js';
import { chicks } from './chicks.js';
import { chinstrap } from './chinstrap.js';
import { emperor } from './emperor.js';
import { erectCrested } from './erectCrested.js';
import { fiordland } from './fiordland.js';
import { galapagos } from './galapagos.js';
import { gentoo } from './gentoo.js';
import { humboldt } from './humboldt.js';
import { king } from './king.js';
import { little } from './little.js';
import { macaroni } from './macaroni.js';
import { magellanic } from './magellanic.js';
import { northernRockhopper } from './northernRockhopper.js';
import { createRigged, shaping } from './rig.js';
import { rockhopper } from './rockhopper.js';
import { royal } from './royal.js';
import { seaElephant } from './seaElephant.js';
import { snares } from './snares.js';
import { yellowEyed } from './yellowEyed.js';

/** @typedef {import('../../contracts.js').GuestName} GuestName */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** @type {Record<string, import('./rig.js').Kind>} */
export const KINDS = {
  gentoo,
  rockhopper,
  adelie,
  king,
  little,
  macaroni,
  chinstrap,
  african,
  seaElephant,
  humboldt,
  magellanic,
  royal,
  yellowEyed,
  fiordland,
  snares,
  erectCrested,
  galapagos,
  northernRockhopper,
  chicks,
  emperor,
};

/** Shapes made ahead and not yet asked for: at most one of each. */
const ahead = new Map();

/** Every step at once, for somebody who was not made ahead. */
function shapeNow(kind, preset) {
  let shape;
  for (const step of shaping(kind, DETAIL[preset], preset, (made) => { shape = made; })) step();
  return shape;
}

/**
 * @param {GuestName} name @param {{ preset?: QualityPreset }} [options]
 * @returns {import('../../contracts.js').Guest}
 */
export function createGuest(name, { preset = 'balanced' } = {}) {
  const kind = KINDS[name];
  if (!kind) return { object: new Group(), long: 1, sounds: [], pose() {}, dispose() {} };
  const key = `${name} ${preset}`;
  const shape = ahead.get(key) ?? shapeNow(kind, preset);
  ahead.delete(key);
  return createRigged(kind, shape);
}

/** What can be made ahead for a guest, in steps of one picture each. Run them in order.
 * @param {GuestName} name @param {QualityPreset} [preset]
 * @returns {(() => void)[]} */
export function guestSteps(name, preset = 'balanced') {
  const kind = KINDS[name];
  const key = `${name} ${preset}`;
  if (!kind || ahead.has(key)) return [];
  return shaping(kind, DETAIL[preset], preset, (shape) => ahead.set(key, shape));
}
