/**
 * @file The clever moments of docs/design.md section 8: what a child really did in one visit to a
 * level. A visit lasts from opening a level until it is solved or another one is opened.
 */

import { crewOf } from './board.js';
import { act, start } from './rules.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Turn} Turn */
/** @typedef {import('../contracts.js').Earned} Earned */
/** @typedef {import('../contracts.js').Halfway} Halfway */

/**
 * Every clever moment, the rarest first: of the moments of one visit, the first that is new to the
 * child is the one that counts. Only these names are saved. A thinking level has 2 or 3 dots.
 *
 * - `shortest`: a level with 3 dots in the fewest swaps there are, without help
 * - `own`: a thinking level solved without help, with another first dive than in Pip's plan
 * - `chain`: three rows or more after one swap in a thinking level, without help
 * - `crowd`: a thinking level with 15 penguins or more, without Pip making a move
 * - `double`: two rows that dive at the same moment in a thinking level, without help
 * - `pip`: a thinking level in which Pip walked and held a side at least once, without help
 * - `straight`: a thinking level without a step back and without help
 * - `onward`: solved after it was hopeless three times, without Pip making a move
 */
export const FEATS = Object.freeze(['shortest', 'own', 'chain', 'crowd', 'double', 'pip', 'straight', 'onward']);

/** Who dives first in this turn, as text. */
const firstDive = (/** @type {Turn} */ turn) => turn.links[0].out.map((who) => who.id).sort((a, b) => a - b).join();

/**
 * The game tells a visit what happens: `turned` for every swap that was played, Pip's too, `walked`
 * when Pip walks, `back` and `again` when the session took them, `helped` with the step of each help,
 * `stuck` each time it becomes hopeless. `seen` and `restore` carry it over a reload.
 * @param {Level} level @param {{ replay?: boolean }} [options] `replay`: it was solved before this
 *   visit, so nothing in it counts
 */
export function createVisit(level, options = {}) {
  /** The turns that led to the position as it is. @type {Turn[]} */
  let line = [];
  /** @type {Turn[][]} */
  const history = [];
  let turns = 0;
  let walked = false;
  let returned = false;
  let step = 0;
  let stuck = 0;

  const change = (/** @type {Turn[]} */ next) => {
    history.push(line);
    line = next;
  };

  return {
    /** @param {Turn} turn */
    turned(turn) {
      change([...line, turn]);
      turns += 1;
      if (level.pip && turn.state.pip !== level.pip) walked = true;
    },
    walked() {
      walked = true;
    },
    back() {
      line = history.pop() ?? [];
      returned = true;
    },
    again() {
      change([]);
      returned = true;
    },
    /** @param {number} given */
    helped(given) {
      step = Math.max(step, given);
    },
    stuck() {
      stuck += 1;
    },
    /** What was counted and cannot be told from the moves that are left.
     * @returns {Halfway['seen']} */
    seen() {
      return { turns, walked, returned, step, stuck };
    },
    /** After the moves of a kept level were made again. @param {Halfway['seen']} was */
    restore(was) {
      ({ turns, walked, returned, step, stuck } = was);
    },
    /** @returns {string[]} the moments of this visit, in the order of `FEATS`; none before it is solved */
    moments() {
      if (options.replay || !line[line.length - 1]?.won) return [];
      const alone = step === 0;
      const thought = level.dots >= 2 && alone;
      const penguins = crewOf(level).filter((figure) => figure.kind === 'penguin').length;
      const links = line.flatMap((turn) => turn.links);
      /** @type {Record<string, boolean>} */
      const met = {
        shortest: alone && level.dots === 3 && turns === level.plan.length,
        own: thought && firstDive(line[0]) !== firstDive(act(level, start(level), level.plan[0])),
        chain: thought && line.some((turn) => turn.links.reduce((rows, link) => rows + link.rows.length, 0) >= 3),
        crowd: level.dots >= 2 && penguins >= 15 && step < 3,
        double: thought && links.some((link) => link.rows.length >= 2),
        pip: thought && walked && links.some((link) => link.held.includes('pip')),
        straight: thought && !returned,
        onward: stuck >= 3 && step < 3,
      };
      return FEATS.filter((name) => met[name]);
    },
  };
}

/**
 * The one thing a solved level brings. A finished part goes first, and the moments of that visit wait
 * for their next chance; a moment counts the first time only.
 * @param {{ part: number|null, moments: string[], feats: string[] }} visit `part`: the part that this
 *   level completed; `feats`: what the save holds already
 * @returns {Earned | null}
 */
export function earn({ part, moments, feats }) {
  if (part != null) return { part };
  const feat = moments.find((name) => !feats.includes(name));
  return feat ? { feat } : null;
}
