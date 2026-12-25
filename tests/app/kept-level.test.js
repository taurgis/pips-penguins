/** A level that was left half way goes on where it was, also after the page was loaded again. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createKept } from '../../src/app/kept-level.js';
import { LEVELS } from '../../src/levels/index.js';
import { EXAMPLES } from '../../docs/reference/rules/levels.mjs';

/** The save's field, and a round trip through text, as the real one makes. */
function memory() {
  let text = 'null';
  return { get: () => JSON.parse(text), set: (halfway) => { text = JSON.stringify(halfway); } };
}

/** A swap, as `app/game.js` passes it on to the visit and notes it. */
function swap(kept, play, move) {
  const turn = play.session.play(move);
  assert.ok(turn, 'the swap is possible');
  play.visit.turned(turn);
  play.seen.add(JSON.stringify(turn.state));
  kept.note(play);
  return turn;
}

const LONG = LEVELS.find((level) => !level.pip && level.plan.length >= 3);
const WITH_PIP = EXAMPLES.find((level) => level.pip);

/** The page is loaded again: nothing is left but the save. */
const reload = (store, level, replay = false) => createKept(store).open(level, replay);

test('after a reload the level is as it was, and can be taken back step by step', () => {
  const store = memory();
  const kept = createKept(store);
  const { play } = kept.open(LONG, false);
  const states = [play.session.state];
  for (const move of LONG.plan.slice(0, -1)) {
    swap(kept, play, move);
    states.push(play.session.state);
  }
  const after = reload(store, LONG);
  assert.equal(after.resumed, true);
  assert.deepEqual(after.play.session.state, states.pop());
  assert.deepEqual([...after.play.seen], [...play.seen]);
  while (states.length) {
    assert.equal(after.play.session.undo(), true);
    assert.deepEqual(after.play.session.state, states.pop());
  }
  assert.equal(after.play.session.canUndo, false);
});

test('Pip stands where he stood, also before a step back and before starting again', () => {
  const store = memory();
  const kept = createKept(store);
  const { play } = kept.open(WITH_PIP, false);
  const other = WITH_PIP.pip === 'left' ? 'right' : 'left';
  const walk = (side) => {
    assert.equal(play.session.walk(side), true);
    play.visit.walked();
    kept.note(play);
  };
  const again = () => {
    assert.equal(play.session.again(), true);
    play.visit.again();
    kept.note(play);
  };
  swap(kept, play, WITH_PIP.plan[0]);
  again();
  // On the start board, but from another side: starting again takes Pip back, and can be undone.
  walk(play.session.state.pip === 'left' ? 'right' : 'left');
  again();
  walk(other);
  const after = reload(store, WITH_PIP).play.session;
  assert.deepEqual(after.state, play.session.state);
  do {
    assert.equal(after.undo(), play.session.undo());
    assert.deepEqual(after.state, play.session.state);
  } while (play.session.canUndo);
});

test('what counts for a treasure is as it was', () => {
  const store = memory();
  const kept = createKept(store);
  const { play } = kept.open(LONG, false);
  swap(kept, play, LONG.plan[0]);
  play.session.undo();
  play.visit.back();
  swap(kept, play, LONG.plan[0]);
  play.visit.stuck();
  play.stuck = true;
  play.visit.helped(1);
  kept.note(play);
  const after = reload(store, LONG).play;
  assert.equal(after.stuck, true);
  assert.deepEqual(after.visit.seen(), play.visit.seen());
  assert.deepEqual(after.visit.seen(), { turns: 2, walked: false, returned: true, step: 1, stuck: 1 });
});

test('a board that changed since, or rules that do, start the level fresh', () => {
  const store = memory();
  const kept = createKept(store);
  swap(kept, kept.open(LONG, false).play, LONG.plan[0]);
  const fresh = (level) => {
    const opened = reload(store, level);
    assert.equal(opened.resumed, false);
    assert.equal(opened.play.session.canUndo, false);
  };
  fresh({ ...LONG, dots: LONG.dots === 1 ? 2 : 1 });
  const halfway = store.get();
  // The same swaps end somewhere else.
  store.set({ ...halfway, to: '00000000' });
  fresh(LONG);
  // A swap that cannot be made.
  store.set({ ...halfway, made: [{ a: 0, b: 0 }] });
  fresh(LONG);
  store.set(halfway);
  assert.equal(reload(store, LONG).resumed, true);
});

test('only an open level with something to take back is stored', () => {
  const store = memory();
  const kept = createKept(store);
  const { play } = kept.open(LONG, false);
  swap(kept, play, LONG.plan[0]);
  play.session.undo();
  play.visit.back();
  kept.note(play);
  assert.equal(store.get(), null);

  for (const move of LONG.plan) swap(kept, play, move);
  assert.equal(play.session.solved, true);
  // The swap that solves it is not stored: the level comes back one swap before it.
  assert.equal(store.get().made.length, LONG.plan.length - 1);
  // Another level does not touch it, and solving this one clears it.
  kept.done(LONG.id + 1);
  assert.notEqual(store.get(), null);
  kept.done(LONG.id);
  assert.equal(store.get(), null);
});
