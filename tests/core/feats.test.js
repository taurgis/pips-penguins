import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXAMPLES, LEVELS } from '../../docs/reference/rules/levels.mjs';
import { createVisit, earn, FEATS } from '../../src/core/feats.js';
import { createSession } from '../../src/core/session.js';

/** Plays swaps in a session and tells a visit, as the game does. */
function play(level, list, visit = createVisit(level)) {
  const session = createSession(level);
  for (const move of list) {
    const turn = session.play(move);
    assert.ok(turn, `${move.a}-${move.b}`);
    visit.turned(turn);
  }
  return visit;
}

/** A thinking level of 3 dots. */
const nine = LEVELS[8];

test('the shortest way of a level with 3 dots, without help', () => {
  assert.deepEqual(play(nine, nine.plan).moments().slice(0, 1), ['shortest']);
  const helped = createVisit(nine);
  helped.helped(1);
  assert.deepEqual(play(nine, nine.plan, helped).moments(), ['crowd'], 'only what allows help');
});

test('nothing on a level that was solved before, and nothing before it is solved', () => {
  assert.deepEqual(play(nine, nine.plan, createVisit(nine, { replay: true })).moments(), []);
  assert.deepEqual(play(nine, nine.plan.slice(0, 2)).moments(), []);
});

test('a level with one dot is no thinking level, and earns nothing for a plan played right', () => {
  const one = LEVELS[0];
  assert.deepEqual(play(one, one.plan).moments(), []);
});

test('without a step back, and after three times stuck', () => {
  assert.ok(play(nine, nine.plan).moments().includes('straight'));
  const visit = createVisit(nine);
  visit.back();
  for (let n = 0; n < 3; n += 1) visit.stuck();
  const moments = play(nine, nine.plan, visit).moments();
  assert.ok(moments.includes('onward') && !moments.includes('straight'), `${moments}`);
});

test('three rows after one swap, two rows at once, and another first dive than Pip’s', () => {
  const chain = { ...LEVELS[4], dots: 2 };
  assert.ok(play(chain, chain.plan).moments().includes('chain'));
  // two rows at once: r r . y y with one hat to be swapped into the middle of a rainbow
  const two = { id: 1, place: 'floe', rows: ['rr.yy', '..*..'], plan: [{ a: 2, b: 7 }], role: 'think', dots: 2 };
  assert.ok(play(two, two.plan).moments().includes('double'));
  const ways = { id: 2, place: 'floe', floes: 2, rows: ['rr..yy', '..ry..'], plan: [{ a: 2, b: 8 }, { a: 3, b: 9 }], role: 'think', dots: 2 };
  const other = play(ways, [...ways.plan].reverse());
  assert.ok(other.moments().includes('own'), `${other.moments()}`);
  assert.ok(!play(ways, ways.plan).moments().includes('own'));
});

test('a crowd of 15 penguins, without Pip doing a swap', () => {
  const crowd = LEVELS[9];
  assert.ok(!play(crowd, crowd.plan).moments().includes('crowd'), 'one dot');
  const thinking = { ...crowd, dots: 2 };
  const visit = createVisit(thinking);
  visit.helped(2);
  assert.ok(play(thinking, thinking.plan, visit).moments().includes('crowd'));
  const done = createVisit(thinking);
  done.helped(3);
  assert.ok(!play(thinking, thinking.plan, done).moments().includes('crowd'));
});

test('Pip walked and held a side', () => {
  // a way that keeps him on the left all along, one swap longer than the shortest
  const plan = [{ a: 5, b: 6, pip: 'left' }, { a: 8, b: 13, pip: 'left' }, { a: 3, b: 8, pip: 'left' }];
  const level = { ...EXAMPLES[0], plan, dots: 2 };
  assert.ok(play(level, level.plan).moments().includes('pip'));
  const still = { ...level, pip: 'left' };
  assert.ok(!play(still, still.plan).moments().includes('pip'), 'he held, but never walked');
  const walked = createVisit(still);
  walked.walked();
  assert.ok(play(still, still.plan, walked).moments().includes('pip'));
});

test('at most one thing: a finished part first, then the rarest moment that is new', () => {
  assert.equal(FEATS.length, 8);
  assert.deepEqual(earn({ part: 2, moments: ['shortest'], feats: [] }), { part: 2 });
  assert.deepEqual(earn({ part: null, moments: ['shortest', 'straight'], feats: ['shortest'] }), { feat: 'straight' });
  assert.equal(earn({ part: null, moments: ['straight'], feats: ['straight'] }), null);
  assert.equal(earn({ part: null, moments: [], feats: [] }), null);
});
