/**
 * @file One level being played: the swaps, Pip's walking, taking them back, and help.
 */

import { crewOf, readLevel } from './board.js';
import { act, allowed, isWon, keyOf, peek, start, whyNot } from './rules.js';
import { createStudy } from './solver.js';
import { nextHelp } from './help.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Session} Session */
/** @typedef {import('../contracts.js').Made} Made */

/** @param {Level} level @returns {Session} */
export function createSession(level) {
  const study = createStudy(level);
  const floe = readLevel(level);
  const first = start(level);
  let state = first;
  /** @type {State[]} */
  const history = [];
  /** What led from each of those on. @type {Made[]} */
  const made = [];
  /** The step of help given last in this position, and the swap that it was about. */
  let step = 0;
  let about = '';
  /** The same for the walk that Pip has to make first. */
  let walking = 0;
  let helped = 0;
  let turns = 0;
  let backs = 0;

  /** Another position: help starts over. */
  const go = (/** @type {State} */ next) => {
    state = next;
    step = 0;
    walking = 0;
  };
  const hopeless = () => study.hopeless(state);
  /** Where Pip stands, or will: only where he can walk. */
  const at = (/** @type {import('../contracts.js').Side} */ side = state.pip) => (floe.pip ? { pip: side } : {});

  return {
    level,
    crew: crewOf(level),
    get state() { return state; },
    get solved() { return isWon(level, state); },
    peek: (a, b) => peek(level, state, a, b),
    why: (spot) => whyNot(level, state, spot),
    play(move) {
      if (isWon(level, state) || !allowed(level, state, move)) return null;
      const turn = act(level, state, move);
      history.push(state);
      made.push({ a: Math.min(move.a, move.b), b: Math.max(move.a, move.b), ...at(move.pip) });
      turns += 1;
      go(turn.state);
      return turn;
    },
    // Walking is free and is no step: it changes neither what was solved nor what can be undone.
    walk(side) {
      if (!floe.pip || state.pip === side || isWon(level, state)) return false;
      state = { ...state, pip: side };
      walking = 0;
      return true;
    },
    undo() {
      const before = history.pop();
      if (!before) return false;
      made.pop();
      backs += 1;
      go(before);
      return true;
    },
    again() {
      if (keyOf(level, state) === keyOf(level, first) && state.pip === first.pip) return false;
      history.push(state);
      made.push({ again: true, ...at() });
      go(first);
      return true;
    },
    look: (ms) => study.run(ms),
    get hopeless() { return hopeless(); },
    get because() {
      if (hopeless() !== true) return null;
      const fewest = study.fewest(state);
      // everybody could still jump, so what is wrong is where the basket ends
      if (floe.goal && fewest === 0) return 'basket';
      return floe.floor.includes('o') && fewest === 1 ? 'hole' : null;
    },
    best: () => (isWon(level, state) ? null : study.plan(state)?.[0] ?? null),
    help() {
      const move = study.plan(state)?.[0];
      if (!move) return { back: true };
      // Another swap than last time, as after a walk: from the start.
      const swap = `${move.a}-${move.b}`;
      if (swap !== about) step = 0;
      about = swap;
      const walks = !!move.pip && move.pip !== state.pip;
      const next = /** @type {1|2|3} */ (walks ? Math.min(2, walking + 1) : Math.min(3, step + 1));
      const help = nextHelp(level, state, study, next);
      // a step back is not counted as help: Pip says that by himself too
      if (walks) walking = next;
      else step = next;
      helped = Math.max(helped, next);
      return help;
    },
    get helped() { return helped; },
    get turns() { return turns; },
    get backs() { return backs; },
    get canUndo() { return history.length > 0; },
    get made() { return made; },
  };
}
