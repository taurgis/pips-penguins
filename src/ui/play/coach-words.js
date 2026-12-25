/**
 * @file Which words Pip uses (docs/onboarding.md sections 2 to 5). The coach (`coach.js`)
 * decides when. The words of a later idea are in its file in `ideas/`, and come first.
 */

import { registerMessages } from '../../i18n/index.js';
import messages from './coach-messages.js';

registerMessages('coach', messages);

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Turn} Turn */
/** @typedef {import('../../contracts.js').Help} Help */
/** @typedef {import('../../contracts.js').Why} Why */
/** @typedef {import('./ideas/index.js').CoachIdea} CoachIdea */
/** @typedef {import('./ideas/index.js').IdeaLine} IdeaLine */
/** @typedef {{ key: string, vars?: Record<string, string|number>, hand?: { pip: null } }} Words */

/** What a level is counted under when it has no lesson and no idea of its own. */
const PLAIN = 'order';
/** So many rows have a number of their own. */
const COUNTED = 4;

/** The rows of the whole turn. @param {Turn} turn */
const rowsOf = (turn) => turn.links.reduce((sum, link) => sum + link.rows.length, 0);

/** @param {readonly CoachIdea[]} ideas */
export function createWords(ideas) {
  for (const idea of ideas) registerMessages(`pip-${idea.name}`, idea.messages);

  /** @returns {Words|null} */
  const own = (/** @type {CoachIdea} */ idea, /** @type {IdeaLine|null|undefined} */ line) => (
    line ? { ...line, key: `pip-${idea.name}.${line.key}` } : null);

  const uses = (/** @type {Level} */ level) => ideas.filter((idea) => idea.uses(level));

  /** The first answer of the ideas of this level that may be given, or null. */
  function fromIdeas(
    /** @type {Level} */ level,
    /** @type {(idea: CoachIdea) => IdeaLine|null|undefined} */ ask,
    /** @type {(name: string) => boolean} */ may = () => true,
  ) {
    for (const idea of uses(level)) {
      const line = may(idea.name) ? ask(idea) : null;
      if (line) return { idea: idea.name, words: /** @type {Words} */ (own(idea, line)) };
    }
    return null;
  }

  return {
    /** What the save counts help for: the level's lesson, else the newest idea on its floe. */
    ideaOf(/** @type {Level} */ level) {
      return level.lesson?.idea ?? uses(level).at(-1)?.name ?? PLAIN;
    },

    /** The line at the start or on the card: the level's own, else that of the idea it brings. */
    lesson(/** @type {Level} */ level, /** @type {'say'|'win'} */ moment) {
      const key = level.lesson?.[moment];
      if (key) return { key: `coach.${key}` };
      const idea = ideas.find((one) => one.name === level.lesson?.idea);
      return idea ? own(idea, idea[moment]?.(level)) : null;
    },

    /**
     * What a turn did that is worth a word, as long as what it teaches is fresh: something of an
     * idea, two rows or more at once, a floe that stayed level, or one that somebody slid on.
     * @param {Level} level @param {Turn} turn @param {(idea: string) => boolean} fresh
     * @returns {Words|null}
     */
    remark(level, turn, fresh) {
      const special = fromIdeas(level, (idea) => idea.turned?.(turn, level), fresh);
      if (special) return special.words;
      const rows = rowsOf(turn);
      if (rows >= 2 && fresh('party')) return { key: `coach.while.rows${rows > COUNTED ? 'More' : rows}` };
      const tipped = turn.links.some((link) => link.slides.length);
      if (!tipped && turn.links[0].held.includes('even') && fresh('middle')) return { key: 'coach.while.level' };
      if (tipped && fresh('tip')) return { key: 'coach.while.tip' };
      return null;
    },

    /**
     * A swap that cannot be done. A swap that makes no row is explained while `row` is fresh;
     * everything that cannot be moved has its words in its idea.
     * @param {Level} level @param {Why} why @param {(idea: string) => boolean} fresh
     * @returns {Words|null}
     */
    refused(level, why, fresh) {
      const special = fromIdeas(level, (idea) => idea.refused?.(why, level));
      if (special) return special.words;
      if ((why === 'row' || why === 'same') && fresh('row')) return { key: why === 'row' ? 'coach.noRow' : 'coach.same' };
      return null;
    },

    /** What a fresh idea adds for a child that waits before the first swap, or null.
     * @param {Level} level @param {boolean} walked @param {(idea: string) => boolean} fresh */
    waiting(level, walked, fresh) {
      return fromIdeas(level, (idea) => idea.waiting?.(level, walked), fresh)?.words ?? null;
    },

    /** @param {Level} level @param {string|null|undefined} because the idea with its own words */
    stuck(level, because) {
      const idea = ideas.find((one) => one.name === because);
      return (idea && own(idea, idea.hopeless?.(level))) ?? { key: 'coach.stuck' };
    },

    /** The words with a step of help, or with a walk that has to come first.
     * @param {Level} level @param {Exclude<Help, { back: true }>} help @returns {Words} */
    help(level, help) {
      const special = fromIdeas(level, (idea) => idea.help?.(help, level));
      if (special) return special.words;
      if ('walk' in help) return { key: help.step === 2 ? 'coach.help.walks' : 'coach.help.walk' };
      return { key: `coach.help.${['row', 'penguin', 'move'][help.step - 1]}` };
    },
  };
}
