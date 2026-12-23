/** @file Rules 3, 4 and 7: every idea counts, Pip has to walk, and the hats add up. */
import { findRows } from '../../src/core/rows.js';
import { codesOf, readLevel } from '../../src/core/board.js';
import { start } from '../../src/core/rules.js';
import { HAT_LETTERS, isPenguinLetter, STAR, whoOf } from './letters.js';
import { toolIdeasOf } from './ideas/index.js';
import { firstSwaps, leans, play, solved } from './play.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('./facts.js').Facts} Facts */

const sameSet = (/** @type {Set<string>} */ a, /** @type {Set<string>} */ b) => a.size === b.size && [...a].every((x) => b.has(x));

/** Whether the level without an idea goes another way (rule 3). `bare` is such a level. */
function otherWay(/** @type {Level} */ bare, /** @type {Facts} */ facts) {
  if (findRows(readLevel(bare), codesOf(bare, start(bare))).length) return true;
  const study = solved(bare);
  if (study.plan(start(bare))?.length !== facts.swaps) return true;
  if (!sameSet(firstSwaps(bare, study).good, facts.good)) return true;
  const done = play(bare, bare.plan);
  return !done.won || leans(done.turns).join() !== facts.tips.join();
}

/** The names of the ideas without which the level goes the same way. */
export function idleIdeas(/** @type {Level} */ level, /** @type {Facts} */ facts) {
  return toolIdeasOf(level)
    .filter((idea) => !idea.seen?.(level, facts.turns, facts.crew) && !idea.without(level).every((bare) => otherWay(bare, facts)))
    .map((idea) => idea.name);
}

/** Rule 4: whether the level can be won as fast with Pip staying where he is. */
export function staysPut(/** @type {Level} */ level, /** @type {number} */ swaps) {
  return solved(level, { walk: false }).plan(start(level))?.length === swaps;
}

/** How many penguins more than rows of three can take: the rainbow hats fill what is short. */
function fits(/** @type {string[]} */ penguins) {
  const stars = penguins.filter((letter) => letter === STAR).length;
  const short = HAT_LETTERS.reduce((sum, hat) => sum + ((3 - (penguins.filter((letter) => letter === hat).length % 3)) % 3), 0);
  return short <= stars && (stars - short) % 3 === 0;
}

/** Rule 7. @param {Level} level @returns {string[]} */
export function hatFaults(level) {
  const penguins = whoOf(level).filter(isPenguinLetter).map((letter) => letter.toLowerCase());
  const hole = !!level.floor?.join('').includes('o');
  const hats = [...HAT_LETTERS, STAR].map((hat) => [hat, penguins.filter((letter) => letter === hat).length])
    .filter(([, n]) => n).map(([hat, n]) => `${n} ${hat}`).join(', ');
  if (hole) {
    const oneLess = penguins.some((_, i) => fits(penguins.filter((__, k) => k !== i)));
    return oneLess ? [] : [`with a hole exactly one penguin has no two friends; here: ${hats}`];
  }
  return fits(penguins) ? [] : [`each hat has to fit in rows of three; here: ${hats}`];
}
