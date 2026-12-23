/**
 * @file Rules 0 to 7, 10 and 11 of docs/level-plan.md section 4, for one level. Rules 8 and 9
 * compare levels, in alike.js. Rule 12, nobody passes through anybody, is `npm run clip`.
 */
import { codesOf, readLevel } from '../../src/core/board.js';
import { findRows } from '../../src/core/rows.js';
import { start } from '../../src/core/rules.js';
import { partOf } from '../../src/shared/campaign.js';
import { seenOf } from './alike.js';
import { hatFaults, idleIdeas, staysPut } from './counts.js';
import { factsOf } from './facts.js';
import { fitFaults, formFaults, ideaCountFaults } from './form.js';
import { idleSides, play, solved, withFewSides } from './play.js';
import { roleFaults } from './roles.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

/** The rules by the name that a fault carries: the number is the one of the level plan. */
export const RULES = {
  form: '0 form', still: '1 stands still', plan: '2 plan', idea: '3 every idea counts', walk: '4 Pip walks',
  role: '5 role', dead: '6 dead positions', hats: '7 hats', alike: '8 too alike', neighbour: '9 two in a row',
  fits: '10 fits', ideas: '11 ideas at once',
};
/** The roles in which Pip has to walk. */
const WALKS = ['choice', 'think', 'peak'];

/**
 * `miss`: how far the finder still is, by fault. `just`: the level may stay when it says why.
 * @typedef {{ rule: keyof typeof RULES, text: string, miss: number, just?: boolean }} Fault
 * @typedef {{ id: number, failures: Fault[], notes: string[], facts?: import('./facts.js').Facts,
 *   seen?: import('./alike.js').Seen }} Result
 */

/**
 * @param {Level} level
 * @param {{ search?: boolean }} [options] `search`: for the finder. A shortest way is written into
 *   the level as its plan, and the slow rules wait until everything else is right.
 * @returns {Result}
 */
export function analyse(level, { search = false } = {}) {
  /** @type {Result} */
  const result = { id: level.id, failures: [], notes: [] };
  const fail = (/** @type {keyof typeof RULES} */ rule, /** @type {string} */ text, miss = 1) => {
    result.failures.push({ rule, text, miss });
  };

  const form = formFaults(level);
  for (const text of [...form.fatal, ...form.faults]) fail('form', text, 100);
  if (form.fatal.length) return result;
  for (const text of fitFaults(level)) fail('fits', text, 10);
  for (const text of ideaCountFaults(level)) fail('ideas', text, 10);
  for (const text of hatFaults(level)) fail('hats', text, 10);
  if (findRows(readLevel(level), codesOf(level, start(level))).length) {
    fail('still', 'there is a row of three at the start', 100);
    return result;
  }

  const study = solved(level);
  const best = study.over ? null : study.plan(start(level));
  if (!best) {
    // fewer penguins left over is nearer to a level that can be won
    fail('plan', study.over ? 'there are too many positions to look at' : 'it cannot be won',
      50 + (study.over ? 1 : study.fewest(start(level)) / (level.rows.join('').length + 1)));
    return result;
  }
  if (search) level.plan = withFewSides(level, best);
  const done = play(level, level.plan);
  if (done.at >= 0) fail('plan', `move ${done.at + 1} of the plan is not allowed`, 20);
  else if (!done.won) fail('plan', 'the plan does not win', 20);
  else {
    if (level.plan.length !== best.length) fail('plan', `the shortest way has ${best.length} swaps, the plan ${level.plan.length}`, 1);
    for (const i of idleSides(level, level.plan)) fail('plan', `move ${i + 1} of the plan names Pip's side, but either side wins`, 1);
  }

  const facts = factsOf(level, study);
  result.facts = facts;
  const part = partOf(level.id);
  let outside = false;
  for (const fault of roleFaults(level.role, part, facts)) {
    if (level.outside && fault.just) {
      result.notes.push(`just outside, and stays: ${fault.text} (${level.outside})`);
      outside = true;
    } else result.failures.push(fault);
  }
  if (level.outside && !outside) result.notes.push('says why it is outside its range, but is not just outside: take `outside` away');
  result.seen = seenOf(level, facts);

  // rules 3 and 4 solve the level again, so the finder asks them last
  if (search && result.failures.length) {
    fail('idea', 'not looked at yet', 0.9);
    return result;
  }
  if (level.pip && WALKS.includes(level.role) && staysPut(level, facts.swaps)) {
    fail('walk', `it is won in ${facts.swaps} swaps without Pip walking; in a ${level.role} he has to`, 0.5);
  }
  for (const name of idleIdeas(level, facts)) fail('idea', `without ${name} it goes the same way`, 0.4);
  return result;
}
