/**
 * @file Which way each floe leans after a dive. The side where most of them jumped off comes up, so
 * the floe leans, and everybody slides, the other way. The middle column (and, with front and back,
 * the middle row) belongs to no side.
 */

import { ELEPHANT, codesOf, readLevel } from './board.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Spot} Spot */
/** @typedef {import('../contracts.js').Side} Side */
/** @typedef {import('../contracts.js').Tip} Tip */
/** @typedef {import('../contracts.js').Link} Link */
/** @typedef {import('./board.js').Floe} Floe */
/** @typedef {{ tips: Tip[], held: Link['held'] }} Lean */

/**
 * `held` says why a floe stays level, and is null where it leans or where nobody dived from it.
 * Pip holds the outer side of the floe that he stands at; a sea elephant holds the side it lies on.
 * @param {Floe} floe @param {readonly number[]} codes the floe after the dive
 * @param {readonly Spot[]} out where they jumped from @param {Side|null} pip @returns {Lean}
 */
export function leanOf(floe, codes, out, pip) {
  const { width, height, four, floes } = floe;
  const back = (height - 1) / 2;
  /** @type {Tip[]} */
  const tips = [];
  /** @type {Link['held']} */
  const held = [];
  for (const { from, to } of floes) {
    const middle = (from + to - 1) / 2;
    const across = (/** @type {Spot} */ spot) => Math.sign((spot % width) - middle);
    const deep = (/** @type {Spot} */ spot) => (four ? Math.sign(Math.floor(spot / width) - back) : 0);
    const here = (/** @type {Spot} */ spot) => spot % width >= from && spot % width < to;
    let x = 0;
    let y = 0;
    let divers = 0;
    for (const spot of out) {
      if (!here(spot)) continue;
      divers += 1;
      x += across(spot);
      y += deep(spot);
    }
    // the side that would come up
    const upX = Math.abs(x) > Math.abs(y) ? Math.sign(x) : 0;
    const upY = Math.abs(y) > Math.abs(x) ? Math.sign(y) : 0;
    /** @type {Tip} */
    let tip = null;
    /** @type {Link['held'][number]} */
    let why = null;
    if (!upX && !upY) {
      if (divers) why = 'middle';
    } else if (upX && pip === (upX < 0 ? 'left' : 'right') && (upX < 0 ? from === 0 : to === width)) {
      why = 'pip';
    } else if (codes.some((code, spot) => code === ELEPHANT && here(spot) && (upX ? across(spot) === upX : deep(spot) === upY))) {
      why = 'elephant';
    } else if (upX) {
      tip = upX < 0 ? 'right' : 'left';
    } else {
      tip = upY < 0 ? 'front' : 'back';
    }
    tips.push(tip);
    held.push(why);
  }
  return { tips, held };
}

/** `state` is the position without those who jumped from the spots `out`.
 *  @param {Level} level @param {State} state @param {readonly Spot[]} out */
export const tipOf = (level, state, out) => leanOf(readLevel(level), codesOf(level, state), out, state.pip);
