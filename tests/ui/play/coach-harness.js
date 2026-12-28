/**
 * The coach in the real game: the real rules, the game screen of `app/` and the play screen on the
 * fake page. Only the board, the sound and the reader just write down what they were asked.
 */
import { createGame } from '../../../src/app/game.js';
import { createSession } from '../../../src/core/session.js';
import { setLocale } from '../../../src/i18n/index.js';
import { LEVELS } from '../../../src/levels/part-01.js';
import { installBrowser } from 'pips-engine/testing/fake-browser.js';

/** Lets the promises of the pictures resolve. */
const settled = () => new Promise((resolve) => { setImmediate(resolve); });

/** An object that records every call; `answers` gives what a call returns. */
function recorder(calls, name, answers = {}) {
  return new Proxy({}, {
    get: (_target, method) => (...args) => {
      calls.push([`${name}.${String(method)}`, ...args]);
      return answers[method]?.(...args);
    },
  });
}

/**
 * @param {number} id the level to open
 * @param {{ known?: Record<string, number>, solved?: number[], levels?: any[] }} [options]
 *   `solved`: by default every level before this one, so that it is new
 */
export function open(id, { known = {}, solved, levels = LEVELS } = {}) {
  const browser = installBrowser();
  setLocale('en');
  const calls = [];
  const save = { ...known };
  const done = solved ?? levels.filter((level) => level.id < id).map((level) => level.id);
  let target = null;
  const board = recorder(calls, 'board', {
    at: () => target,
    play: () => Promise.resolve(),
    walk: () => Promise.resolve(),
    arrive: () => Promise.resolve(),
    rest: () => Promise.resolve(),
    screenOf: () => ({ x: 0, y: 0 }),
  });
  const game = createGame({
    root: /** @type {any} */ (browser.document.body),
    board: /** @type {any} */ (board),
    audio: /** @type {any} */ (recorder(calls, 'audio')),
    reader: /** @type {any} */ (recorder(calls, 'reader')),
    levels,
    placeFor: (name) => /** @type {any} */ ({ name }),
    onSolved(levelId) {
      const isNew = !done.includes(levelId);
      if (isNew) done.push(levelId);
      return { isNew, earned: null };
    },
    solved: () => done,
    restNow: () => null,
    onMoreTime: () => {},
    leftHanded: () => false,
    known: (idea) => save[idea] ?? 0,
    onKnown(idea, times) { save[idea] = times; },
    onHome: () => {},
    onMap: () => {},
    insets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    prepareAhead: () => {},
  });

  const of = (name) => calls.filter(([what]) => what === name).map(([, ...args]) => args);
  const level = () => levels.find((one) => one.id === game.levelId);

  /** Frames go by, a tenth of a second each. */
  function wait(seconds) {
    for (let t = 0; t < seconds - 0.05; t += 0.1) game.update(0.1);
  }

  /** One tap with a finger, on a spot, on Pip or beside everything. */
  function tap(what) {
    target = what;
    browser.window.dispatch('pointerdown', { pointerId: 1 });
    game.down(0, 0);
    game.up(0, 0, false);
    browser.window.dispatch('pointerup', { pointerId: 1 });
  }

  const find = (key) => browser.find(key);

  const at = {
    browser, game, calls, save, of, wait, tap, find,
    /** What Pip's bubble says, or null when it is away. */
    said() {
      const bubble = browser.byClass('play-bubble');
      return !bubble || bubble.hidden ? null : browser.byClass('play-line-text').textContent;
    },
    /** A swap by two taps, and the end of its picture. */
    async swap(a, b) {
      tap({ spot: a });
      // an empty spot cannot be picked: then the other one goes first
      const picked = of('board.pick').at(-1)?.[0] === a;
      if (!picked) tap({ spot: b });
      tap({ spot: picked ? b : a });
      await settled();
      // the game looks whether it can still be won; after the last swap the party goes before the card
      wait(game.running ? 0.1 : 1.1);
    },
    press(key) {
      browser.window.dispatch('pointerdown', { pointerId: 2 });
      find(key).click();
      browser.window.dispatch('pointerup', { pointerId: 2 });
      wait(0.1);
    },
    finger(on) {
      browser.window.dispatch(on ? 'pointerdown' : 'pointerup', { pointerId: 3 });
    },
    /** Every step of help that the board was asked to show, without the ones taken away. */
    helps: () => of('board.help').map(([help]) => help).filter(Boolean),
    /** What the hand on the floe shows now, or null. */
    hand: () => of('board.hand').at(-1)?.[0] ?? null,
    /** The hand on Step back. */
    pointing: () => browser.byClass('play-hand')?.hidden === false,
    glowing: (key) => find(key).classList.contains('is-glowing'),
    level,
  };
  game.start(id);
  return at;
}

/** As `open`, once the level has come in. */
export async function arrived(id, options) {
  const at = open(id, options);
  await settled();
  return at;
}

const spots = (level) => level.rows.join('').length;
const beside = (level, a, b) => {
  const width = level.rows[0].length;
  return (b === a + 1 && a % width < width - 1) || b === a + width;
};

/** A swap after the moves given that makes no row, with the reason. */
export function noRow(level, after = []) {
  const session = createSession(level);
  for (const move of after) session.play(move);
  for (let a = 0; a < spots(level); a += 1) {
    for (let b = a + 1; b < spots(level); b += 1) {
      if (!beside(level, a, b)) continue;
      const peek = session.peek(a, b);
      if (!peek.ok && peek.why === 'row' && session.state.spots[a] !== null) return { a, b };
    }
  }
  throw new Error(`no swap without a row in level ${level.id}`);
}

/** The swaps from the start that are allowed, split by whether the level can still be won. */
export function firstSwaps(level) {
  const found = { winning: [], dead: [] };
  for (let a = 0; a < spots(level); a += 1) {
    for (let b = a + 1; b < spots(level); b += 1) {
      const session = createSession(level);
      if (!beside(level, a, b) || !session.play({ a, b })) continue;
      while (!session.look(1000));
      found[session.hopeless ? 'dead' : 'winning'].push({ a, b });
    }
  }
  return found;
}
