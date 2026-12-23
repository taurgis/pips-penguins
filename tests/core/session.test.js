import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXAMPLES, LEVELS } from '../../docs/reference/rules/levels.mjs';
import { act, keyOf, moves, start } from '../../src/core/rules.js';
import { createSession } from '../../src/core/session.js';
import { createStudy } from '../../src/core/solver.js';
import { nextHelp } from '../../src/core/help.js';
import { positions, random, randomLevel } from './boards.mjs';

const ALL = [...LEVELS, ...EXAMPLES];
const look = (session) => { while (!session.look(100)); };

/** Taps help until the swap comes, walking when Pip has to, until the level is won. */
function follow(session, say) {
  for (let taps = 0; !session.solved; taps += 1) {
    assert.ok(taps < 100, `${say}: help goes round`);
    const help = session.help();
    assert.ok(!('back' in help), `${say}: help gives up`);
    if ('walk' in help) {
      if (help.step === 2) assert.ok(session.walk(help.walk), say);
    } else if (help.step === 3) assert.ok(session.play(help.move), `${say}: the helped swap counts`);
  }
}

test('following help from any position that can still be won wins', () => {
  const boards = [...ALL, ...Array.from({ length: 5000 }, (_, seed) => randomLevel(seed))];
  for (const level of boards) {
    const study = createStudy(level);
    for (const { state, turns } of positions(level)) {
      const way = study.plan(state);
      if (!way?.length) {
        assert.deepEqual(nextHelp(level, state, study, 1), { back: true });
        continue;
      }
      assert.ok(turns.length, `level ${level.id}: a way on needs a swap`);
      let at = state;
      let won = false;
      for (let n = 0; n < 30 && !won; n += 1) {
        let help = nextHelp(level, at, study, 3);
        if ('walk' in help) {
          at = { ...at, pip: help.walk };
          help = nextHelp(level, at, study, 3);
        }
        assert.equal(help.step, 3, `level ${level.id} at ${keyOf(level, at)}`);
        const turn = act(level, at, help.move);
        at = turn.state;
        won = turn.won;
      }
      assert.ok(won, `level ${level.id} ${level.rows} from ${keyOf(level, state)}`);
    }
  }
});

test('help comes in three steps, each about the same swap, and starts over after a swap', () => {
  const session = createSession(LEVELS[2]);
  const one = session.help();
  assert.equal(one.step, 1);
  assert.equal(one.spots.length, 3);
  assert.equal(one.hat, 'party');
  const two = session.help();
  assert.ok(one.spots.includes(two.spot), 'the one that has to move is one of them');
  const three = session.help();
  assert.ok([three.move.a, three.move.b].includes(two.spot));
  assert.equal(session.help().step, 3);
  assert.equal(session.helped, 3);
  assert.ok(session.play(three.move));
  assert.equal(session.help().step, 1);
});

test('Pip walks for help only when the way cannot be taken from where he stands, at the second step', () => {
  const session = createSession(EXAMPLES[0]);
  assert.equal(session.state.pip, 'right');
  // the first swap of the shortest way works with him on the right, the second does not
  assert.equal(session.help().step, 1);
  assert.equal(session.help().step, 2);
  assert.ok(session.play(session.help().move));
  assert.deepEqual(session.help(), { walk: 'left', step: 1 });
  assert.deepEqual(session.help(), { walk: 'left', step: 2 });
  assert.equal(session.state.pip, 'right', 'the game lets him go, not the session');
  assert.ok(session.walk('left'));
  assert.equal(session.help().step, 1);
});

test('help for the levels that are planned ends solved', () => {
  for (const level of ALL) {
    const session = createSession(level);
    follow(session, `level ${level.id}`);
    assert.equal(session.turns, level.plan.length, `level ${level.id}: a shortest way`);
  }
});

test('undo gives back exactly the earlier position, Pip’s side too, in 1,000 random games', () => {
  for (let seed = 0; seed < 1000; seed += 1) {
    const level = randomLevel(seed);
    const rnd = random(seed);
    const session = createSession(level);
    const before = [];
    for (let n = 0; n < 40; n += 1) {
      const roll = rnd();
      const open = moves(level, session.state);
      if (roll < 0.1) session.walk(rnd() < 0.5 ? 'left' : 'right');
      else if (roll < 0.15 && session.canUndo) {
        assert.ok(session.undo());
        assert.deepEqual(session.state, before.pop(), `seed ${seed}`);
      } else if (roll < 0.2) {
        const old = session.state;
        if (session.again()) before.push(old);
      } else if (open.length && !session.solved) {
        const { a, b } = open[Math.floor(rnd() * open.length)];
        const old = session.state;
        assert.ok(session.play({ a, b }), `seed ${seed}`);
        before.push(old);
      }
    }
    while (before.length) {
      assert.ok(session.undo());
      assert.deepEqual(session.state, before.pop(), `seed ${seed}`);
    }
    assert.equal(session.undo(), false);
  }
});

test('a swap that does not count changes nothing', () => {
  const session = createSession(LEVELS[0]);
  assert.equal(session.play({ a: 0, b: 1 }), null);
  assert.equal(session.turns, 0);
  assert.equal(session.canUndo, false);
  assert.equal(session.again(), false);
  assert.equal(session.walk('left'), false);
  assert.equal(session.why(0), null);
  assert.equal(session.peek(0, 1).ok, false);
});

test('again goes back to the start and can itself be undone; walking alone is no step', () => {
  const level = EXAMPLES[0];
  const session = createSession(level);
  assert.ok(session.walk('left'));
  assert.equal(session.canUndo, false);
  assert.equal(session.undo(), false);
  assert.ok(session.play(level.plan[0]));
  const after = session.state;
  assert.ok(session.again());
  assert.deepEqual(session.state, start(level));
  assert.ok(session.undo());
  assert.equal(session.state, after);
  assert.equal(session.backs, 1);
});

test('it says at once when a level cannot be won any more, and nothing before it knows', () => {
  const level = LEVELS[3];
  const session = createSession(level);
  assert.equal(session.hopeless, null);
  look(session);
  assert.equal(session.hopeless, false);
  assert.equal(session.because, null);
  const study = createStudy(level);
  const wrong = moves(level, session.state).find((move) => !study.plan(act(level, session.state, move).state));
  assert.ok(wrong, 'level 4 has a wrong first swap');
  session.play(wrong);
  assert.equal(session.hopeless, true);
  assert.equal(session.best(), null);
  assert.deepEqual(session.help(), { back: true });
  assert.equal(session.helped, 0, 'a step back is no help');
  session.undo();
  assert.equal(session.hopeless, false);
  assert.ok(session.best());
});

/** The first position after one swap that is lost with a reason. */
function lost(level) {
  const study = createStudy(level);
  for (const move of moves(level, start(level))) {
    const session = createSession(level);
    session.play(move);
    look(session);
    if (session.hopeless && session.because) return session.because;
  }
  return study.dead;
}

test('with a hole or a basket it says why', () => {
  const basket = { id: 1, place: 'floe', rows: ['.r..F', 'r.r..'], goal: 'left', plan: [], role: 'show', dots: 1 };
  assert.equal(lost(basket), 'basket');
  const hole = { id: 2, place: 'floe', rows: ['r.r.', '.r.y'], floor: ['....', 'o...'], plan: [], role: 'show', dots: 1 };
  const session = createSession(hole);
  session.play({ a: 1, b: 5 });
  look(session);
  assert.equal(session.hopeless, true);
  assert.equal(session.because, 'hole');
});
