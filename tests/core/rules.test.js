import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codesOf, crewOf, keyOf, neighbours, readLevel } from '../../src/core/board.js';
import { rowsOf } from '../../src/core/rows.js';
import { act, isWon, moves, peek, start, whyNot } from '../../src/core/rules.js';
import { slideAll } from '../../src/core/slide.js';
import { tipOf } from '../../src/core/tip.js';

/** @returns {import('../../src/contracts.js').Level} */
const level = (rows, more = {}) => ({ id: 1, place: 'floe', rows, plan: [], role: 'show', dots: 1, ...more });

test('a level is read with everybody in the order of the spots', () => {
  const one = level(['.rE.', 'F*Y.'], { floor: ['x...', '...o'], goal: 'left' });
  assert.deepEqual(crewOf(one), [
    { kind: 'penguin', hat: 'bobble', at: 1 }, { kind: 'elephant', at: 2 }, { kind: 'basket', at: 4 },
    { kind: 'penguin', hat: 'rainbow', at: 5 }, { kind: 'penguin', hat: 'party', at: 6 },
  ]);
  assert.deepEqual(start(one), { spots: [null, 0, 1, null, 2, 3, 4, null], ice: [4], pip: null });
  assert.deepEqual(codesOf(one, start(one)), [0, 1, 20, 0, 21, 9, 12, 0]);
  assert.equal(readLevel(one).floor, 'x......o');
  assert.throws(() => readLevel(level(['.q.'])), /level 1/);
  assert.throws(() => readLevel(level(['...', '..'])), /rows/);
  assert.throws(() => readLevel(level(['...'], { floes: 2 })), /even/);
});

test('a level that is changed in place is read again', () => {
  const one = level(['rr.r']);
  assert.equal(crewOf(one)[0].hat, 'bobble');
  one.rows[0] = 'bb.b';
  assert.equal(crewOf(one)[0].hat, 'muffs');
});

test('neighbours are beside, behind and in front, never round the edge', () => {
  const one = level(['....', '....', '....']);
  assert.deepEqual(neighbours(one, 0), [1, 4]);
  assert.deepEqual(neighbours(one, 3), [2, 7]);
  assert.deepEqual(neighbours(one, 5), [4, 6, 1, 9]);
});

test('a row is three or more, a rainbow hat fits in every one, and a row inside another is not one', () => {
  const rows = (text) => rowsOf(level([text]), start(level([text])));
  assert.deepEqual(rows('rr*yy.'), [[0, 1, 2], [2, 3, 4]]);
  assert.deepEqual(rows('*rrr..'), [[0, 1, 2, 3]]);
  assert.deepEqual(rows('**....'), []);
  assert.deepEqual(rows('rrRr..'), []);
});

test('a finger that holds is told who would jump, which way it leans and why it stays level', () => {
  const one = level(['rr..', '..r.', '....'], { pip: 'left' });
  const held = peek(one, start(one), 2, 6);
  assert.deepEqual(held, { ok: true, out: [0, 1, 2], tips: [null], held: ['pip'] });
  assert.deepEqual(peek(one, { ...start(one), pip: 'right' }, 2, 6), { ok: true, out: [0, 1, 2], tips: ['right'], held: [null] });
  assert.deepEqual(peek(one, start(one), 0, 1), { ok: false, why: 'same' });
  assert.deepEqual(peek(one, start(one), 6, 10), { ok: false, why: 'row' });
});

test('what cannot be done says why', () => {
  const one = level(['RrEF', 'r...', '....'], { floor: ['....', '.#o.', 'x...'], goal: 'right' });
  const state = start(one);
  assert.deepEqual([0, 2, 3, 5, 6, 8, 12].map((spot) => whyNot(one, state, spot)), ['frozen', 'elephant', 'basket', 'block', 'hole', 'edge', 'edge']);
  assert.equal(whyNot(one, state, 1), null);
  assert.equal(whyNot(one, state, 7), null);
  assert.deepEqual(peek(one, state, 4, 0), { ok: false, why: 'frozen' });
});

test('a turn says who dived in which order, who melted and who slid where', () => {
  // the last red one walks up into the row; the two beside it on the right come free and slide
  const one = level(['rr..', '.Yry', '....']);
  const turn = act(one, start(one), { a: 2, b: 6 });
  assert.equal(turn.links.length, 1);
  const [link] = turn.links;
  assert.deepEqual(link.rows, [[0, 1, 2]]);
  assert.deepEqual(link.out, [{ id: 0, spot: 0, floe: 0 }, { id: 1, spot: 1, floe: 0 }, { id: 3, spot: 2, floe: 0 }]);
  assert.deepEqual(link.thaw, [2]);
  assert.deepEqual([link.tips, link.held], [['right'], [null]]);
  assert.deepEqual(link.slides, [{ id: 2, from: 5, to: 6, gone: false, floe: 0 }]);
  assert.deepEqual(turn.state.ice, []);
  assert.equal(turn.before.spots[2], null);
  assert.equal(turn.won, false);
});

test('through a hole a penguin is gone, and the level is won when nobody is left', () => {
  const one = level(['..r..', 'rr.y.', '.....'], { floor: ['.....', '....o', '.....'] });
  const turn = act(one, start(one), { a: 2, b: 7 });
  assert.deepEqual(turn.links[0].slides, [{ id: 3, from: 8, to: 9, gone: true, floe: 0 }]);
  assert.ok(turn.won && isWon(one, turn.state));
});

test('with a basket it also has to be on the side of its goal', () => {
  const one = level(['rr..F', '..r..'], { goal: 'left' });
  const turn = act(one, start(one), { a: 2, b: 7 });
  assert.equal(turn.won, false);
  assert.equal(isWon({ ...one, goal: 'right' }, turn.state), true);
});

test('where Pip can walk every swap is there for both sides, and a move puts him there', () => {
  const one = level(['rr..', '..r.'], { pip: 'left' });
  assert.deepEqual(moves(one, start(one)).map((m) => [m.a, m.b, m.pip]), [[2, 6, 'left'], [2, 6, 'right']]);
  const turn = act(one, start(one), { a: 6, b: 2, pip: 'right' });
  assert.deepEqual(turn.move, { a: 2, b: 6, pip: 'right' });
  assert.equal(turn.before.pip, 'left');
  assert.equal(turn.state.pip, 'right');
});

test('a position is its hats and its ice, not who is who and not where Pip stands', () => {
  const one = level(['r.r.', 'Y...'], { pip: 'left' });
  const state = start(one);
  const other = { spots: [1, null, 0, null, 2, null, null, null], ice: state.ice, pip: 'right' };
  assert.equal(keyOf(one, other), keyOf(one, state));
  assert.notEqual(keyOf(one, { ...state, ice: [] }), keyOf(one, state));
});

test('the heavier side sinks, and with both as heavy the side they jumped from comes up', () => {
  const tips = (rows, out, more) => {
    const one = level(rows, more);
    const { tips: [tip], held: [held], pulled: [pulled] } = tipOf(one, start(one), out);
    return [tip, held, pulled];
  };
  assert.deepEqual(tips(['rr.r'], [0]), ['left', null, false]);
  assert.deepEqual(tips(['r..r'], [3]), ['left', null, false]);
  assert.deepEqual(tips(['r..r'], [0]), ['right', null, false]);
  assert.deepEqual(tips(['r..r'], [1, 2]), [null, 'even', false]);
  // a middle jump moves it too
  assert.deepEqual(tips(['r.r.r'], [2]), [null, 'even', false]);
  assert.deepEqual(tips(['r.rrr'], [2]), ['right', null, false]);
  // a sea elephant weighs as much as six, a basket nothing
  assert.deepEqual(tips(['E.rrrrr'], [3]), ['left', null, true]);
  assert.deepEqual(tips(['FFr..r.r'], [0]), ['right', null, false]);
});

test('the lean and the slide can be asked for by themselves', () => {
  const one = level(['...r', '....', '....'], { four: true });
  // as much to the right as to the back: the jump agrees with neither, so across
  assert.deepEqual(tipOf(one, start(one), [0, 1, 2]).tips, ['right']);
  const slid = slideAll(one, start(one), ['front']);
  assert.deepEqual(slid.slides, [{ id: 0, from: 3, to: 11, gone: false, floe: 0 }]);
  assert.equal(slid.state.spots[11], 0);
});

test('a sea elephant takes its side down, and with two floes Pip holds only the floe he stands at', () => {
  const heavy = level(['E....', '.....', '.....']);
  assert.deepEqual(tipOf(heavy, start(heavy), [1, 6, 11]), { tips: ['left'], held: [null], pulled: [true] });
  assert.deepEqual(tipOf(heavy, start(heavy), [3, 8, 13]), { tips: ['left'], held: [null], pulled: [true] });
  const two = level(['......', '......'], { floes: 2, pip: 'left' });
  assert.deepEqual(tipOf(two, start(two), [0, 6]), { tips: [null, null], held: ['pip', null], pulled: [false, false] });
  assert.deepEqual(tipOf(two, start(two), [3, 9]), { tips: [null, 'right'], held: [null, null], pulled: [false, false] });
});
