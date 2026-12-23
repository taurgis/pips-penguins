/**
 * The game screen with the real rules, and a board, play screen, sound and
 * reader that only write down what they were asked.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../../src/app/game.js';
import { createSession } from '../../src/core/session.js';
import { LEVELS } from '../../src/levels/index.js';
import { EXAMPLES } from '../../docs/reference/rules/levels.mjs';

/** The ten levels these tests are about: later parts must not move them. */
const FIRST_TEN = LEVELS.slice(0, 10);
/** A level with Pip on a side, for the walking. Its number is free above the ten. */
const WITH_PIP = EXAMPLES.find((level) => level.pip);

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
 * The floe here is ten pixels a spot. A finger touches what `point` says, and the
 * picture of a turn ends only when the test says so.
 */
function setUp({ solved = [], levels = [...FIRST_TEN, WITH_PIP] } = {}) {
  const calls = [];
  let target = null;
  let level = levels[0];
  let finishPlay = () => {};
  const at = (spot) => ({ x: (spot % level.rows[0].length) * 10, y: Math.floor(spot / level.rows[0].length) * 10 });
  const board = recorder(calls, 'board', {
    load: (next) => { level = next; },
    at: () => target,
    play: () => new Promise((resolve) => { finishPlay = () => resolve(undefined); }),
    finish: () => finishPlay(),
    screenOf: (what) => ('spot' in what ? at(what.spot) : { x: -10, y: 0 }),
    walk: () => Promise.resolve(),
    arrive: () => Promise.resolve(),
    rest: () => Promise.resolve(),
  });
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
function move(t, { a, b }) {
  t.tap({ spot: a });
  t.tap({ spot: b });
}

test('level 1 is solved by two taps', async () => {
  const t = setUp();
  t.game.start(1);
  move(t, LEVELS[0].plan[0]);
  assert.equal(t.of('board.play').length, 1);
  assert.equal(t.game.busy, true);
  await t.rest();
  assert.deepEqual(t.of('onSolved'), [[1]]);
  assert.equal(t.of('ui.solved')[0][0].isNew, true);
  assert.equal(t.game.busy, false);
  assert.equal(t.game.running, false);
  assert.ok(t.sounds().includes('solved'));
});

test('level 3 is solved by swiping, move for move', async () => {
  const t = setUp({ solved: [1, 2] });
  t.game.start(3);
  for (const { a, b } of LEVELS[2].plan) {
    t.swipe(a, b, 0.8);
    await t.rest();
  }
  assert.deepEqual(t.of('onSolved'), [[3]]);
});

test('what a swipe shows is what letting go does', () => {
  const t = setUp();
  t.game.start(1);
  const { a, b } = LEVELS[0].plan[0];
  t.swipe(a, b, 0.4);
  assert.deepEqual(t.of('ui.held').at(-1), [null]);
  assert.equal(t.of('board.hold').at(-1)[1].go, false);
  assert.equal(t.of('board.play').length, 0);
  t.swipe(a, b, 0.5);
  assert.ok(t.of('ui.held').some(([peek]) => peek?.ok));
  assert.equal(t.of('board.hold').at(-1)[1].go, true);
  assert.equal(t.of('board.play').length, 1);
});

/** A finger on the first spot of level 1 that swaps, and where it goes from there, in shares of the way. */
function finger(t) {
  const { a, b } = LEVELS[0].plan[0];
  const [dx, dy] = b - a === 1 ? [10, 0] : [0, 10];
  return {
    a, b,
    down: () => t.touch(a),
    move: (k, aside = 0) => t.game.move(dx * k + dy * aside, dy * k + dx * aside),
    up: (k) => t.game.up(dx * k, dy * k, true),
    last: () => t.of('board.hold').at(-1)[1],
  };
}

test('a finger that rolls back a little as it comes off still swaps, one that goes back does not', () => {
  const t = setUp();
  t.game.start(1);
  const f = finger(t);
  f.down();
  f.move(0.6);
  f.up(0.2);
  assert.equal(t.of('board.play').length, 0);
  f.down();
  f.move(0.6);
  f.up(0.35);
  assert.equal(t.of('board.play').length, 1);
});

test('a finger lifts at once what can be lifted, and a shaky one stays with its neighbour', () => {
  const t = setUp();
  t.game.start(1);
  const f = finger(t);
  f.down();
  assert.deepEqual(t.of('board.grab'), [[f.a]]);
  f.move(0.5, 0.4);
  assert.equal(f.last().b, f.b);
  f.move(0.5, 0.55);
  assert.equal(f.last().b, f.b, 'a little further to the side changes nothing');
  f.move(0.4, 0.8);
  assert.notEqual(f.last().b, f.b);
  assert.equal(t.of('board.let').length, 0, 'it was never put down on the way');
  t.game.cancelFinger();
  assert.equal(t.of('board.let').length, 1);
  assert.equal(t.of('board.play').length, 0);
});

test('a swap that makes no row is refused, with a shake and a sound', () => {
  const t = setUp();
  t.game.start(1);
  const session = createSession(LEVELS[0]);
  const spot = session.state.spots.findIndex((id) => id !== null);
  const other = [spot - 1, spot + 1, spot + 4].find((b) => b >= 0 && !session.peek(spot, b).ok);
  move(t, { a: spot, b: other });
  assert.equal(t.of('board.play').length, 0);
  assert.equal(t.of('ui.refused').length, 1);
  assert.equal(t.of('board.refuse').length, 1);
  assert.ok(t.sounds().includes('no'));
});

test('a second tap on the picked penguin puts them down; a cancelled finger lifts nobody', () => {
  const t = setUp();
  t.game.start(1);
  const { a } = LEVELS[0].plan[0];
  t.tap({ spot: a });
  t.tap({ spot: a });
  assert.deepEqual(t.of('board.pick'), [[a], [null]]);
  t.game.down(0, 0);
  t.game.cancelFinger();
  assert.equal(t.of('board.play').length, 0);
});

test('a finger that lands while a turn still moves is answered at once', async () => {
  const t = setUp({ solved: [1, 2] });
  t.game.start(3);
  const [first, second] = LEVELS[2].plan;
  move(t, first);
  assert.equal(t.game.busy, true);
  const finished = t.of('board.finish').length;
  move(t, second);
  assert.equal(t.of('board.finish').length, finished + 1);
  assert.equal(t.of('ui.turned').length, 1, 'what the turn brought is said at once');
  assert.equal(t.of('board.play').length, 2);
  await settled();
  assert.equal(t.of('ui.turned').length, 1, 'and only once');
});

test('Step back and Again', async () => {
  const t = setUp({ solved: [1, 2] });
  t.game.start(3);
  assert.equal(t.state().canUndo, false);
  move(t, LEVELS[2].plan[0]);
  await t.rest();
  assert.equal(t.state().canUndo, true);
  t.callbacks().onUndo();
  assert.equal(t.state().canUndo, false);
  assert.equal(t.of('board.show').length, 1);
  const names = t.calls.map(([name, what]) => (name === 'audio.sfx' ? `sfx ${what}` : name));
  assert.ok(names.lastIndexOf('sfx undo') < names.lastIndexOf('board.show'), 'the sound comes before the picture');
  t.callbacks().onRestart();
  assert.equal(t.of('board.show').length, 1, 'nothing to start again');
  move(t, LEVELS[2].plan[0]);
  await t.rest();
  t.callbacks().onRestart();
  assert.equal(t.of('board.show').length, 2);
});

test('help comes in three steps, and the third is played', () => {
  const t = setUp();
  t.game.start(1);
  const { onHelp } = t.callbacks();
  assert.deepEqual([onHelp().step, onHelp().step], [1, 2]);
  assert.equal(t.of('board.play').length, 0);
  assert.equal(onHelp().step, 3);
  assert.equal(t.of('board.play').length, 1);
});

test('a tap on Pip walks where he can, and asks for help where he cannot', () => {
  const t = setUp();
  t.game.start(1);
  t.tap({ pip: null });
  assert.equal(t.of('board.walk').length, 0);
  assert.equal(t.of('ui.askPip').length, 1, 'the coach hears of it');
  assert.equal(t.of('board.help').some(([help]) => help?.step === 1), true);
  t.game.start(WITH_PIP.id);
  const side = WITH_PIP.pip === 'left' ? 'right' : 'left';
  t.tap({ pip: side });
  assert.deepEqual(t.of('board.walk'), [[side]]);
  assert.deepEqual(t.of('ui.walked'), [[side]]);
  assert.ok(t.sounds().includes('walk'));
  // The key W walks back.
  t.game.walkOver();
  assert.equal(t.of('board.walk').length, 2);
});

/** A swap after which nothing wins any more, or null. */
function deadEnd(level) {
  const session = createSession(level);
  const width = level.rows[0].length;
  for (let a = 0; a < session.state.spots.length; a += 1) {
    for (const b of [a + 1, a + width]) {
      if (b >= session.state.spots.length || !session.peek(a, b).ok || !session.play({ a, b })) continue;
      while (!session.look(100));
      const lost = session.hopeless === true;
      session.undo();
      // The penguin first: two taps start on somebody.
      if (lost) return session.state.spots[a] === null ? { a: b, b: a } : { a, b };
    }
  }
  return null;
}

test('it says once that the level cannot be won any more, and takes it back', async () => {
  const level = [...LEVELS, ...EXAMPLES].find(deadEnd);
  assert.ok(level, 'a level with a dead end');
  const t = setUp({ levels: [level] });
  t.game.start(level.id);
  move(t, deadEnd(level));
  await t.rest();
  for (let n = 0; n < 300; n += 1) t.game.update(0.02);
  assert.equal(t.of('ui.hopeless').at(-1)[0], true);
  assert.equal(t.of('ui.hopeless').filter(([on]) => on).length, 1);
  assert.equal(t.sounds().filter((name) => name === 'stuck').length, 1);
  t.callbacks().onUndo();
  t.game.update(0.02);
  assert.equal(t.of('ui.hopeless').at(-1)[0], false);
});

test('a level that is left goes on where it was, until progress is reset', async () => {
  const t = setUp({ solved: [1, 2] });
  t.game.start(3);
  move(t, LEVELS[2].plan[0]);
  await t.rest();
  t.game.close();
  t.game.start(3);
  assert.deepEqual(t.of('ui.start').at(-1).slice(1), [true, true]);
  assert.equal(t.state().canUndo, true);
  t.game.close();
  t.game.forget();
  t.game.start(3);
  assert.equal(t.state().canUndo, false);
});

test('a winning move is never lost, also when the child leaves at once', async () => {
  const t = setUp();
  t.game.start(1);
  move(t, LEVELS[0].plan[0]);
  t.game.close();
  assert.deepEqual(t.of('onSolved'), [[1]]);
  await settled();
  assert.deepEqual(t.of('ui.close').length, 1, 'the screen is gone');
});

test('a tap ends the party', async () => {
  const t = setUp();
  t.game.start(1);
  move(t, LEVELS[0].plan[0]);
  await t.rest();
  assert.equal(t.callbacks().skip(), true);
  assert.equal(t.callbacks().skip(), false);
});

test('help that only points leaves a picked penguin picked, help that swaps puts them down', () => {
  const t = setUp();
  t.game.start(1);
  t.tap({ spot: LEVELS[0].plan[0].a });
  const picks = t.of('board.pick').length;
  t.callbacks().onHelp();
  t.callbacks().onHelp();
  assert.equal(t.of('board.pick').length, picks);
  t.callbacks().onHelp();
  assert.deepEqual(t.of('board.pick').at(-1), [null]);
  assert.equal(t.of('board.play').length, 1);
});

test('another level is offered only when one is open besides the one on the screen', () => {
  const t = setUp({ solved: [1], levels: [...LEVELS] });
  t.game.start(2);
  assert.equal(t.callbacks().canOther(), false, 'levels 1 to 4 open one at a time');
  const later = setUp({ solved: [1, 2, 3, 4], levels: [...LEVELS] });
  later.game.start(6);
  assert.equal(later.callbacks().canOther(), true);
  later.callbacks().onOther();
  assert.equal(later.game.levelId, 7);
  later.callbacks().onOther();
  assert.notEqual(later.game.levelId, 7, 'never the level on the screen');
});
