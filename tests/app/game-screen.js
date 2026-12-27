/**
 * The game screen with the real rules, and a board, play screen, sound and
 * reader that only write down what they were asked.
 */
import { createGame } from '../../src/app/game.js';
import { LEVELS } from '../../src/levels/index.js';
import { EXAMPLES } from '../../docs/reference/rules/levels.mjs';

/** The ten levels these tests are about: later parts must not move them. */
export const FIRST_TEN = LEVELS.slice(0, 10);
/** A level with Pip on a side, for the walking. Its number is free above the ten. */
export const WITH_PIP = EXAMPLES.find((level) => level.pip);

/** Lets the promises of the pictures resolve. */
export const settled = () => new Promise((resolve) => { setImmediate(resolve); });

/** An object that records every call; `answers` gives what a call returns, `values` its properties. */
function recorder(calls, name, answers = {}, values = {}) {
  return new Proxy(values, {
    get: (target, method) => (method in target ? target[method] : (...args) => {
      calls.push([`${name}.${String(method)}`, ...args]);
      return answers[method]?.(...args);
    }),
  });
}

/**
 * The floe here is ten pixels a spot. A finger touches what `point` says, and the
 * picture of a turn ends only when the test says so.
 */
export function setUp({ solved = [], levels = [...FIRST_TEN, WITH_PIP], calm = false } = {}) {
  const calls = [];
  let target = null;
  let level = levels[0];
  let finishPlay = () => {};
  const at = (spot) => ({ x: (spot % level.rows[0].length) * 10, y: Math.floor(spot / level.rows[0].length) * 10 });
  const board = recorder(calls, 'board', {
    load: (next) => { level = next; },
    // A press says its spot itself, so that a finger that waits still lands on it.
    at: (x) => (x >= 1000 ? { spot: x - 1000 } : target),
    play: () => new Promise((resolve) => { finishPlay = () => resolve(undefined); }),
    finish: () => finishPlay(),
    screenOf: (what) => ('spot' in what ? at(what.spot) : { x: -10, y: 0 }),
    walk: () => Promise.resolve(),
    arrive: () => Promise.resolve(),
    rest: () => Promise.resolve(),
  }, { calm, hurrying: false });
  let callbacks;
  // As the play screen does: a tap on Pip goes to the coach, which asks the game for help.
  const ui = recorder(calls, 'ui', { covers: () => null, askPip: () => callbacks.onHelp() });
  const done = [...solved];
  const game = createGame({
    root: /** @type {any} */ ({}),
    board: /** @type {any} */ (board),
    audio: /** @type {any} */ (recorder(calls, 'audio')),
    reader: /** @type {any} */ (recorder(calls, 'reader')),
    levels,
    placeFor: (name) => /** @type {any} */ ({ name }),
    onSolved(levelId) {
      const isNew = !done.includes(levelId);
      if (isNew) done.push(levelId);
      calls.push(['onSolved', levelId]);
      return { isNew, earned: null };
    },
    solved: () => done,
    restNow: () => null,
    onMoreTime: () => {},
    leftHanded: () => false,
    known: () => 0,
    onKnown: () => {},
    onHome: () => calls.push(['onHome']),
    onMap: () => calls.push(['onMap']),
    marks: /** @type {any} */ (recorder(calls, 'marks')),
    createUi: (_root, given) => {
      callbacks = given;
      return /** @type {any} */ (ui);
    },
    insets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    prepareAhead: () => {},
  });

  const of = (name) => calls.filter(([what]) => what === name).map(([, ...args]) => args);
  const tap = (what) => {
    target = what;
    game.down(0, 0);
    game.up(0, 0, false);
  };
  /** A finger from one spot, so far along the way to the next one. */
  const swipe = (from, to, k) => {
    target = { spot: from };
    const [a, b] = [at(from), at(to)];
    game.down(0, 0);
    game.move((b.x - a.x) * k, (b.y - a.y) * k);
    game.up((b.x - a.x) * k, (b.y - a.y) * k, true);
  };
  /** The picture of a turn comes to rest. */
  const rest = async () => {
    finishPlay();
    await settled();
    game.update(0.02);
  };
  return {
    game, calls, of, tap, swipe, rest,
    /** A finger comes down on a spot. */
    touch: (spot) => {
      target = { spot };
      game.down(0, 0);
    },
    callbacks: () => callbacks,
    sounds: () => of('audio.sfx').map(([name]) => name),
    state: () => of('ui.sync').at(-1)[0],
  };
}

/** Two taps on the two spots of a swap. */
export function move(t, { a, b }) {
  t.tap({ spot: a });
  t.tap({ spot: b });
}
