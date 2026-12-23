/**
 * @file Everybody slides the way the floe leans, until the edge or somebody else stops them, those in
 * front first. Fresh snow holds who comes to it. Over a hole a penguin dives in; a sea elephant and
 * the basket stop before it. The frozen do not move.
 */

import { NOBODY, codesOf, isFrozen, isPenguin, readLevel } from './board.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Spot} Spot */
/** @typedef {import('../contracts.js').Tip} Tip */
/** @typedef {import('./board.js').Floe} Floe */
/** @typedef {{ from: Spot, to: Spot, gone: boolean, floe: number }} Went */

const WAYS = Object.freeze({ left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] });

/**
 * @param {Floe} floe @param {readonly number[]} codes @param {readonly Tip[]} tips
 * @returns {{ codes: number[], went: Went[] }} `went` in the order in which they start
 */
export function slideCodes(floe, codes, tips) {
  const { width, height, floor, floes } = floe;
  const next = codes.slice();
  /** @type {Went[]} */
  const went = [];
  floes.forEach(({ from, to }, p) => {
    const tip = tips[p];
    if (!tip) return;
    const [dx, dy] = WAYS[tip];
    const along = dx ? to - from : height;
    const lanes = dx ? height : to - from;
    // k = 0 is the spot at the edge that they slide to
    const spotAt = (/** @type {number} */ lane, /** @type {number} */ k) => {
      const q = dx + dy > 0 ? along - 1 - k : k;
      return dx ? lane * width + from + q : q * width + from + lane;
    };
    for (let lane = 0; lane < lanes; lane += 1) {
      for (let k = 1; k < along; k += 1) {
        const start = spotAt(lane, k);
        const code = next[start];
        if (!code || isFrozen(code) || floor[start] === '~') continue;
        let at = k;
        let gone = false;
        while (at > 0) {
          const ahead = spotAt(lane, at - 1);
          const ground = floor[ahead];
          if (ground === 'x' || ground === '#' || next[ahead] || (ground === 'o' && !isPenguin(code))) break;
          at -= 1;
          if (ground === 'o') gone = true;
          if (ground === 'o' || ground === '~') break;
        }
        if (at === k) continue;
        const end = spotAt(lane, at);
        next[start] = NOBODY;
        if (!gone) next[end] = code;
        went.push({ from: start, to: end, gone, floe: p });
      }
    }
  });
  return { codes: next, went };
}

/** The slides of a position for these tips, and the position afterwards.
 *  @param {Level} level @param {State} state @param {readonly Tip[]} tips */
export function slideAll(level, state, tips) {
  const { went } = slideCodes(readLevel(level), codesOf(level, state), tips);
  const spots = state.spots.slice();
  const slides = went.map(({ from, to, gone, floe }) => {
    const id = /** @type {number} */ (spots[from]);
    spots[from] = null;
    if (!gone) spots[to] = id;
    return { id, from, to, gone, floe };
  });
  return { state: { spots, ice: state.ice, pip: state.pip }, slides };
}
