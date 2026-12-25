/**
 * @file Which way each floe leans, as a seesaw does: **weight times distance from the middle.** A
 * penguin weighs one, the sea elephant six, the fish basket nothing. Who stands further out weighs
 * more; in the middle column (with front and back the middle row) nobody weighs on either side.
 * After a dive everybody slides to the side that weighs more. In balance, the side they jumped from
 * comes up: it was the one that hung down. Pip holds his side down.
 */

import { BASKET, ELEPHANT, NOBODY, codesOf, readLevel } from './board.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Spot} Spot */
/** @typedef {import('../contracts.js').Side} Side */
/** @typedef {import('../contracts.js').Tip} Tip */
/** @typedef {import('../contracts.js').Link} Link */
/** @typedef {import('./board.js').Floe} Floe */
/** @typedef {{ tips: Tip[], held: Link['held'], pulled: boolean[] }} Lean */
/** @typedef {{ from: number, to: number }} Half */

/** As many penguins as a sea elephant is heavy. */
export const ELEPHANT_WEIGHT = 6;

const weightOf = (/** @type {number} */ code) => (code === NOBODY || code === BASKET ? 0 : code === ELEPHANT ? ELEPHANT_WEIGHT : 1);

/** Which side of one floe a spot is on: x -1 left, 1 right; y -1 back, 1 front; 0 the middle. */
function sidesOf(/** @type {Floe} */ floe, /** @type {Half} */ { from, to }) {
  const { width, height, four } = floe;
  const middle = (from + to - 1) / 2;
  const back = (height - 1) / 2;
  return (/** @type {Spot} */ spot) => ({
    x: Math.sign((spot % width) - middle),
    y: four ? Math.sign(Math.floor(spot / width) - back) : 0,
  });
}

/** How far a spot is from the middle of its floe, in half columns and half rows: whole numbers. */
function armsOf(/** @type {Floe} */ floe, /** @type {Half} */ { from, to }) {
  const { width, height, four } = floe;
  return (/** @type {Spot} */ spot) => ({
    x: 2 * (spot % width) - (from + to - 1),
    y: four ? 2 * Math.floor(spot / width) - (height - 1) : 0,
  });
}

/** How much more weighs on the right than on the left (`x`), and at the front than at the back (`y`):
 *  every weight counted by how far out it is. */
function balance(/** @type {Floe} */ floe, /** @type {readonly number[]} */ codes, /** @type {Half} */ half) {
  const arm = armsOf(floe, half);
  let x = 0;
  let y = 0;
  codes.forEach((code, spot) => {
    const column = spot % floe.width;
    if (column < half.from || column >= half.to) return;
    const at = arm(spot);
    x += weightOf(code) * at.x;
    y += weightOf(code) * at.y;
  });
  return { x, y };
}

/**
 * The way that a difference sends a floe down, or null when it is none. The larger difference counts.
 * As much across as in depth: the way that agrees with `jump`, and else across.
 * @returns {Tip}
 */
function down(/** @type {number} */ x, /** @type {number} */ y, /** @type {Tip} */ jump = null) {
  const across = x > 0 ? 'right' : 'left';
  const deep = y > 0 ? 'front' : 'back';
  if (!x && !y) return null;
  if (Math.abs(x) > Math.abs(y)) return across;
  if (Math.abs(y) > Math.abs(x)) return deep;
  return jump === deep ? deep : across;
}

/** Whether the sea elephant did it: the floe goes down where one lies although the others do not weigh more there. */
function byElephant(/** @type {Floe} */ floe, /** @type {readonly number[]} */ codes, /** @type {Half} */ { from, to }, /** @type {Tip} */ tip) {
  if (!tip) return false;
  const arm = armsOf(floe, { from, to });
  const axis = tip === 'left' || tip === 'right' ? 'x' : 'y';
  const way = tip === 'right' || tip === 'front' ? 1 : -1;
  let lies = false;
  let more = 0;
  codes.forEach((code, spot) => {
    const column = spot % floe.width;
    const at = arm(spot)[axis] * way;
    if (column < from || column >= to || !at) return;
    if (code === ELEPHANT) lies ||= at > 0;
    else more += weightOf(code) * at;
  });
  return lies && more <= 0;
}

/** Whether a floe that went down `tip` would bring the side up that Pip holds. */
function pipHolds(/** @type {Floe} */ floe, /** @type {Half} */ { from, to }, /** @type {Tip} */ tip, /** @type {Side|null} */ pip) {
  return (tip === 'right' && pip === 'left' && from === 0) || (tip === 'left' && pip === 'right' && to === floe.width);
}

/**
 * `held` says why a floe stays level, and is null where it leans or where nobody dived from it.
 * `pulled`: the floe goes down because of the sea elephant.
 * @param {Floe} floe @param {readonly number[]} codes the floe after the dive
 * @param {readonly Spot[]} out where they jumped from @param {Side|null} pip @returns {Lean}
 */
export function weigh(floe, codes, out, pip) {
  /** @type {Tip[]} */
  const tips = [];
  /** @type {Link['held']} */
  const held = [];
  /** @type {boolean[]} */
  const pulled = [];
  for (const half of floe.floes) {
    const side = sidesOf(floe, half);
    let x = 0;
    let y = 0;
    let divers = 0;
    for (const spot of out) {
      const column = spot % floe.width;
      if (column < half.from || column >= half.to) continue;
      divers += 1;
      x += side(spot).x;
      y += side(spot).y;
    }
    // with both sides equally heavy the side they jumped from comes up, so the other goes down
    const jump = down(Math.abs(x) > Math.abs(y) ? -x : 0, Math.abs(y) > Math.abs(x) ? -y : 0);
    const weight = balance(floe, codes, half);
    let tip = divers ? down(weight.x, weight.y, jump) ?? jump : null;
    /** @type {Link['held'][number]} */
    let why = divers && !tip ? 'even' : null;
    if (pipHolds(floe, half, tip, pip)) [tip, why] = [null, 'pip'];
    tips.push(tip);
    held.push(why);
    pulled.push(byElephant(floe, codes, half, tip));
  }
  return { tips, held, pulled };
}

/**
 * How each floe lies at rest: down on its heavier side, level when both are equal or Pip holds it.
 * @param {Floe} floe @param {readonly number[]} codes @param {Side|null} pip
 * @returns {{ tip: Tip, more: number, load: number }[]} `more`: by how much that side weighs more, in penguins
 *   times half columns; `load`: all the weight on the floe
 */
export function restOf(floe, codes, pip) {
  return floe.floes.map((half) => {
    const { x, y } = balance(floe, codes, half);
    const tip = down(x, y);
    const more = Math.max(Math.abs(x), Math.abs(y));
    const load = codes.reduce((sum, code, spot) => {
      const column = spot % floe.width;
      return column < half.from || column >= half.to ? sum : sum + weightOf(code);
    }, 0);
    return pipHolds(floe, half, tip, pip) ? { tip: null, more: 0, load } : { tip, more, load };
  });
}

/** `state` is the position without those who jumped from the spots `out`.
 *  @param {Level} level @param {State} state @param {readonly Spot[]} out */
export const tipOf = (level, state, out) => weigh(readLevel(level), codesOf(level, state), out, state.pip);
