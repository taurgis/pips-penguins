/** @file What a level asks, in numbers: everything that rules 5 to 9 read. */
import { crewOf, readLevel } from '../../src/core/board.js';
import { start } from '../../src/core/rules.js';
import { floorOf, penguinsIn, SHUT, STAR, whoOf } from './letters.js';
import { toolIdeasOf } from './ideas/index.js';
import { firstSwaps, leans, play } from './play.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

/** Penguins and other things on the spots where one can stand. */
export function fullOf(/** @type {Level} */ level) {
  const room = floorOf(level).filter((letter) => !SHUT.includes(letter)).length;
  return whoOf(level).filter((letter) => letter !== '.').length / room;
}

/** Whether the rows of a step of a chain lie across, in depth, or both. */
function lie(/** @type {Level} */ level, /** @type {number[][]} */ rows) {
  const { width } = readLevel(level);
  return rows.map((row) => (row[1] - row[0] === 1 && row[0] % width < width - 1 ? 'h' : 'v'));
}

/**
 * @param {Level} level @param {ReturnType<typeof import('./play.js').solved>} study
 * The simulated player and the dead share are those of the solver; the chain, the leaning and the
 * rows are those of the level's own plan.
 */
export function factsOf(level, study) {
  const first = start(level);
  const swaps = study.plan(first)?.length ?? null;
  const { turns } = play(level, level.plan);
  const { good, all, wrong } = firstSwaps(level, study);
  return {
    swaps: /** @type {number} */ (swaps),
    wins: study.wins(first, 1),
    wins2: study.wins(first, 2),
    dead: /** @type {number} */ (study.dead),
    positions: study.size,
    full: fullOf(level),
    penguins: penguinsIn(level),
    chain: Math.max(0, ...turns.map((turn) => turn.links.length)),
    good,
    firsts: all.size,
    wrong,
    tips: leans(turns),
    rows: [...new Set(turns.flatMap((turn) => turn.links.flatMap((link) => lie(level, link.rows))))].sort().join(''),
    ideas: toolIdeasOf(level).map((idea) => idea.name),
    hats: new Set(whoOf(level).filter((letter) => letter !== '.' && letter !== STAR && /[rybg]/i.test(letter)).map((letter) => letter.toLowerCase())).size,
    crew: crewOf(level),
    turns,
  };
}

/** @typedef {ReturnType<typeof factsOf>} Facts */
