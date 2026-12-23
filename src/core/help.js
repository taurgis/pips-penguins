/**
 * @file Pip's help, one step further each time, always along a shortest way (docs/design.md
 * section 5). 1: these penguins can jump together. 2: this one has to move. 3: the swap itself.
 */

import { HATS, RAINBOW, codesOf, readLevel } from './board.js';
import { findRows } from './rows.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Move} Move */
/** @typedef {import('../contracts.js').Help} Help */
/** @typedef {ReturnType<typeof import('./solver.js').createStudy>} Study */

/**
 * The row that a swap makes, and who has to move for it: the penguin that ends up in the row, from
 * where it stands now. `spots`: where those who will jump stand now.
 * @param {Level} level @param {State} state @param {Move} move
 */
export function rowOfSwap(level, state, move) {
  const codes = codesOf(level, state);
  const after = codes.slice();
  [after[move.a], after[move.b]] = [codes[move.b], codes[move.a]];
  const rows = findRows(readLevel(level), after);
  const ways = [{ from: move.a, to: move.b }, { from: move.b, to: move.a }];
  for (const { from, to } of ways) {
    const row = codes[from] ? rows.find((spots) => spots.includes(to)) : undefined;
    if (!row) continue;
    const hat = row.map((spot) => after[spot]).find((code) => code !== RAINBOW) ?? RAINBOW;
    const swapped = (spot) => (spot === move.a ? move.b : spot === move.b ? move.a : spot);
    return { spot: from, spots: row.map(swapped), hat: HATS[hat] };
  }
  throw new Error(`level ${level.id}: the swap ${move.a}-${move.b} makes no row`);
}

/**
 * The help of this step from here. Has Pip to stand on the other side for the way on, the answer is
 * that walk, also for the next step: the game lets him go at step 2.
 * @param {Level} level @param {State} state @param {Study} study @param {1|2|3} step
 * @returns {Help} a step back when it cannot be won from here, and also when it is already won
 */
export function nextHelp(level, state, study, step) {
  const move = study.plan(state)?.[0];
  if (!move) return { back: true };
  if (move.pip && move.pip !== state.pip) return { walk: move.pip, step: step === 1 ? 1 : 2 };
  if (step === 3) return { step: 3, move };
  const { spot, spots, hat } = rowOfSwap(level, state, move);
  return step === 2 ? { step: 2, spot } : { step: 1, spots, hat };
}
