/** @file `check`: every rule for a set of levels, each against the others. */
import { pairFaults } from './alike.js';
import { analyse, RULES } from './analyse.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('./analyse.js').Result} Result */

/**
 * @param {Level[]} levels the whole set, so that rules 8 and 9 see them all
 * @returns {Result[]} by number. Of two levels that are too alike, the later one is refused.
 */
export function checkLevels(levels) {
  const results = levels.map((level) => analyse(level)).sort((a, b) => a.id - b.id);
  results.forEach((result, i) => {
    if (i && results[i - 1].id === result.id) result.failures.push({ rule: 'form', text: 'two levels have this number', miss: 1 });
    if (!result.seen) return;
    /** one fault of a kind is enough */
    const told = new Set();
    // the neighbours first, so that rule 9 names the level next door
    for (let k = i - 1; k >= 0; k -= 1) {
      const { seen } = results[k];
      if (!seen || results[k].id === result.id) continue;
      for (const fault of pairFaults(result.seen, seen)) {
        if (!told.has(fault.rule)) result.failures.push(fault);
        told.add(fault.rule);
      }
    }
  });
  return results;
}

/** One line for every fault and note. */
export const faultLines = (/** @type {Result[]} */ results) => results.flatMap((r) => [
  ...r.failures.map((f) => `level ${r.id}  [rule ${RULES[f.rule]}]  ${f.text}`),
  ...r.notes.map((note) => `level ${r.id}  note: ${note}`),
]);
