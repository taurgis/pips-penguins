/** @file A plan played on a level, and a level solved. */
import { act, allowed, isWon, moves, start } from '../../src/core/rules.js';
import { createStudy } from '../../src/core/solver.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').Move} Move */
/** @typedef {import('../../src/contracts.js').Turn} Turn */

/**
 * Plays moves that are allowed. `at`: the number of the first that is not, or -1.
 * @param {Level} level @param {readonly Move[]} plan
 */
export function play(level, plan) {
  let state = start(level);
  /** @type {Turn[]} */
  const turns = [];
  for (let i = 0; i < plan.length; i += 1) {
    if (!allowed(level, state, plan[i])) return { turns, state, at: i, won: false };
    const turn = act(level, state, plan[i]);
    turns.push(turn);
    state = turn.state;
  }
  return { turns, state, at: -1, won: isWon(level, state) };
}

/** A study that has looked at everything. @param {Level} level @param {{ walk?: boolean }} [options] */
export function solved(level, options) {
  const study = createStudy(level, options);
  while (!study.run(1000));
  return study;
}

/** Which way the floes lean, one text per step of the chains: `<` `>` `^` `v` `=`. */
export function leans(/** @type {readonly Turn[]} */ turns) {
  const sign = { left: '<', right: '>', back: '^', front: 'v' };
  return turns.flatMap((turn) => turn.links.map((link) => link.tips.map((tip) => (tip ? sign[tip] : '=')).join('')));
}

/** The first swaps after which the level can still be won, as "a-b", and those after which it cannot. */
export function firstSwaps(/** @type {Level} */ level, study = solved(level)) {
  const first = start(level);
  const good = new Set();
  const all = new Set();
  let wrong = 0;
  for (const move of moves(level, first)) {
    const swap = `${move.a}-${move.b}`;
    all.add(swap);
    if (study.hopeless(act(level, first, move).state)) wrong += 1;
    else good.add(swap);
  }
  return { good, all, wrong };
}

const other = (/** @type {'left'|'right'} */ side) => (side === 'left' ? 'right' : 'left');

/**
 * The moves of a plan that name Pip's side although either side would win.
 * @param {Level} level @param {readonly Move[]} plan a plan that wins
 */
export const idleSides = (level, plan) => plan.flatMap((move, i) => {
  if (!move.pip) return [];
  const turned = plan.map((one, k) => (k === i ? { ...one, pip: other(/** @type {'left'|'right'} */ (move.pip)) } : one));
  return play(level, turned).won ? [i] : [];
});

/** A plan with Pip's side only where it has to be that side. @param {Level} level @param {Move[]} plan */
export function withFewSides(level, plan) {
  let kept = plan.map((move) => ({ ...move }));
  for (let i = 0; i < kept.length; i += 1) {
    if (idleSides(level, kept).includes(i)) kept = kept.map((move, k) => (k === i ? { a: move.a, b: move.b } : move));
  }
  return kept;
}

/** A shortest way as a level's plan, or null. @param {Level} level */
export function planFor(level, study = solved(level)) {
  const way = study.plan(start(level));
  return way && withFewSides(level, way);
}
