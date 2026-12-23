/**
 * @file The ten places of a part and what each asks for (docs/level-plan.md section 3).
 * Part 1 has its own order (docs/onboarding.md section 2).
 */
import { LEVELS_PER_PART, partOf } from '../../src/shared/campaign.js';

/** @typedef {import('../../src/contracts.js').Role} Role */
/** @typedef {[number, number]} Range */

const USUAL = 'show use twist choice breather think think think peak feast';
const FIRST = 'show use twist choice breather think think breather peak feast';

/** @returns {Role} the role of a level by its place in the journey */
export function roleOf(/** @type {number} */ id) {
  return /** @type {Role} */ ((partOf(id) === 1 ? FIRST : USUAL).split(' ')[(id - 1) % LEVELS_PER_PART]);
}

/** The places that are meant to be easy. */
export const isEasy = (/** @type {Role} */ role) => ['show', 'use', 'twist', 'breather', 'feast'].includes(role);

/**
 * `swaps`: of the shortest way. `wins`: the share that a player wins who looks one move ahead;
 * for think and peak from part 2 to part 20. `wins2`: looking two ahead. `full`: things on the
 * spots where one can stand. `dead`: share of positions at most. `chain`: the longest chain at
 * least. `wrong`: whether there is a wrong first swap: 0 none, 1 at least one.
 * @type {Readonly<Record<Role, { swaps: Range, wins: [Range, Range], full: Range, dead: number,
 *   dots: 1|2|3, wins2?: number, chain?: number, wrong?: 0|1 }>>}
 */
const ROLES = {
  show: { swaps: [2, 3], wins: [[1, 1], [1, 1]], full: [0.4, 0.5], dead: 0.2, dots: 1, wrong: 0 },
  use: { swaps: [2, 4], wins: [[0.75, 1], [0.75, 1]], full: [0.45, 0.6], dead: 0.45, dots: 1 },
  twist: { swaps: [2, 4], wins: [[0.75, 1], [0.75, 1]], full: [0.45, 0.62], dead: 0.45, dots: 2 },
  choice: { swaps: [3, 5], wins: [[0.5, 0.75], [0.5, 0.75]], full: [0.45, 0.62], dead: 0.6, dots: 2, wrong: 1 },
  breather: { swaps: [1, 3], wins: [[0.8, 1], [0.8, 1]], full: [0.45, 0.75], dead: 0.35, dots: 1, chain: 2 },
  think: { swaps: [3, 5], wins: [[0.4, 0.67], [0.33, 0.55]], full: [0.55, 0.72], dead: 0.6, dots: 2 },
  peak: { swaps: [3, 6], wins: [[0.22, 0.45], [0.12, 0.35]], full: [0.55, 0.77], dead: 0.6, dots: 3, wins2: 0.5 },
  feast: { swaps: [2, 5], wins: [[0.6, 1], [0.6, 1]], full: [0.65, 0.77], dead: 0.45, dots: 1, chain: 2 },
};

/** What the role of this place asks, with the ranges that grow with the journey worked out. */
export function rangeOf(/** @type {Role} */ role, /** @type {number} */ part) {
  const { wins: [first, last], ...rest } = ROLES[role];
  const t = Math.min(1, Math.max(0, (part - 2) / 18));
  const grown = (/** @type {number} */ i) => Math.round((first[i] + (last[i] - first[i]) * t) * 1000) / 1000;
  return { ...rest, wins: /** @type {Range} */ ([grown(0), grown(1)]) };
}

/** How far outside a range a level may fall and still stay, when it says why (`Level.outside`). */
export const JUST = Object.freeze({ swaps: 1, wins: 0.05, full: 0.05 });

const EPS = 1e-9;
const percent = (/** @type {number} */ share) => `${Math.round(share * 100)}%`;
const short = (/** @type {number} */ value, /** @type {Range} */ [low, high]) =>
  (value < low - EPS ? low - value : value > high + EPS ? value - high : 0);

/**
 * Rules 5 and 6. `miss`: how far from the range, for the finder. `just`: near enough that the level
 * may stay when it says why. Rule 6, the dead share, never may.
 * @param {Role} role @param {number} part
 * @param {{ swaps: number, wins: number, wins2: number, full: number, dead: number, chain: number, wrong: number }} facts
 * @returns {{ rule: 'role'|'dead', text: string, miss: number, just: boolean }[]}
 */
export function roleFaults(role, part, facts) {
  const range = rangeOf(role, part);
  const who = `a ${role} of part ${part}`;
  /** @type {ReturnType<typeof roleFaults>} */
  const faults = [];
  const add = (miss, weight, just, text) => faults.push({ rule: 'role', text, miss: miss * weight, just: miss <= just + EPS });
  if (facts.dead > range.dead + EPS) {
    faults.push({ rule: 'dead', text: `${percent(facts.dead)} of the positions are dead; ${who} may have ${percent(range.dead)}`, miss: (facts.dead - range.dead) * 2, just: false });
  }
  // part 1 keeps the approved levels as they are
  if (part === 1) return faults;
  const [low, high] = range.swaps;
  const swaps = short(facts.swaps, range.swaps);
  if (swaps) add(swaps, 0.5, JUST.swaps, `${facts.swaps} swaps; ${who} has ${low} to ${high}`);
  const wins = short(facts.wins, range.wins);
  if (wins) add(wins, 2, JUST.wins, `wins at the first try ${percent(facts.wins)}; ${who} has ${percent(range.wins[0])} to ${percent(range.wins[1])}`);
  if (range.wins2 && facts.wins2 < range.wins2 - EPS) {
    add(range.wins2 - facts.wins2, 2, JUST.wins, `looking two ahead wins ${percent(facts.wins2)}; ${who} has at least ${percent(range.wins2)}`);
  }
  const full = short(facts.full, range.full);
  if (full) add(full, 2, JUST.full, `${percent(facts.full)} full; ${who} is ${percent(range.full[0])} to ${percent(range.full[1])} full`);
  if (range.chain && facts.chain < range.chain) add(range.chain - facts.chain, 0.5, 0, `no chain; ${who} has one of ${range.chain} or more`);
  if (range.wrong === 0 && facts.wrong) add(1, 0.4, 0, `a first swap is wrong; in ${who} none may be`);
  if (range.wrong === 1 && !facts.wrong) add(1, 0.4, 0, `no first swap is wrong; ${who} has one`);
  return faults;
}
