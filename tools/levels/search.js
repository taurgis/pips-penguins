/**
 * @file One try of the finder: a first board, then small changes, keeping each one that the check
 * has no more to complain about. Tries are numbered, and the same number gives the same board.
 */
import { pairFaults } from './alike.js';
import { analyse } from './analyse.js';
import { draw, levelOf, nudge } from './make.js';
import { rng } from './rng.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/**
 * What a search asks for. `drawing`: a floe drawn by hand (`around`); without it the board is
 * drawn by chance (`find`). `others`: what the other levels look like, for rules 8 and 9.
 * @typedef {{ id: number, role: import('../../src/contracts.js').Role, ideas: string[], seed: number,
 *             drawing?: import('./make.js').Drawing, others: import('./alike.js').Seen[] }} Ask
 */
/** `off`: how far from passing, 0 when it passes; `faults`: what is left. */
/** @typedef {{ index: number, off: number, faults: string[], level: Level }} Tried */

/** Boards drawn before the best of them is changed, changes at most, and without gain. */
const STARTS = 40;
const STEPS = 500;
const PATIENCE = 120;

function judge(/** @type {any} */ board, /** @type {Ask} */ ask) {
  const level = levelOf(board, ask.id, ask.drawing?.outside);
  const result = analyse(level, { search: true });
  const faults = result.failures.filter((f) => f.text !== 'not looked at yet').map((f) => f.text);
  let off = result.failures.reduce((sum, f) => sum + f.miss, 0);
  if (result.seen) {
    const told = new Set();
    for (const other of ask.others) {
      for (const fault of pairFaults(result.seen, other)) {
        if (told.has(fault.rule)) continue;
        told.add(fault.rule);
        off += fault.miss;
        faults.push(fault.text);
      }
    }
  }
  return { board, level, off, faults };
}

/** @param {Ask} ask @param {number} index @returns {Tried | null} null when no board could be drawn */
export function tryOne(ask, index) {
  const R = rng((ask.seed * 1000003 + ask.id) * 65599 + index);
  /** @type {ReturnType<typeof judge> | null} */
  let best = null;
  for (let i = 0; i < STARTS && !(best && best.off < 3); i += 1) {
    const board = draw(ask, R);
    if (!board) continue;
    const next = judge(board, ask);
    if (!best || next.off < best.off) best = next;
  }
  if (!best) return null;
  for (let step = 0, idle = 0; step < STEPS && idle < PATIENCE && best.off > 0; step += 1) {
    const board = nudge(best.board, ask, R);
    const next = board && judge(board, ask);
    idle = next && next.off < best.off - 1e-9 ? 0 : idle + 1;
    if (next && next.off <= best.off + 1e-9) best = next;
  }
  return { index, off: best.off, faults: best.faults, level: best.level };
}
