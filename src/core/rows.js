/**
 * @file Rows of three or more equal hats, across and in depth.
 */

import { RAINBOW, codesOf, isPenguin, readLevel } from './board.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Spot} Spot */
/** @typedef {import('./board.js').Floe} Floe */

/**
 * The longest rows on a floe of codes. A rainbow hat fits in every row, so one penguin can be in two
 * rows of one line; a row that lies inside another one is not a row of its own.
 * @param {Floe} floe @param {readonly number[]} codes @returns {Spot[][]}
 */
export function findRows(floe, codes) {
  const { width, height } = floe;
  /** @type {Spot[][]} */
  const rows = [];
  const scan = (/** @type {number} */ lines, /** @type {number} */ long, /** @type {number} */ step, /** @type {number} */ next) => {
    for (let line = 0; line < lines; line += 1) {
      const first = line * next;
      let reached = 0;
      for (let from = 0; from + 3 <= long; from += 1) {
        let to = from;
        let hat = 0;
        for (; to < long; to += 1) {
          const code = codes[first + to * step];
          if (!isPenguin(code)) break;
          if (code === RAINBOW) continue;
          if (hat && code !== hat) break;
          hat = code;
        }
        if (to - from < 3 || to <= reached) continue;
        reached = to;
        rows.push(Array.from({ length: to - from }, (_, i) => first + (from + i) * step));
      }
    }
  };
  scan(height, width, 1, width);
  scan(width, height, width, 1);
  return rows;
}

/** Every row of three or more in a position. @param {Level} level @param {State} state */
export const rowsOf = (level, state) => findRows(readLevel(level), codesOf(level, state));
