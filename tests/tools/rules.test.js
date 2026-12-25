/** `npm run levels check`: it accepts good levels and refuses a bad one for each rule. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS as TEN, EXAMPLES } from '../../docs/reference/rules/levels.mjs';
import { old } from '../../docs/reference/rules/form.mjs';
import * as R from '../../docs/reference/rules/rules.mjs';
import { analyse, RULES } from '../../tools/levels/analyse.js';
import { checkLevels, faultLines } from '../../tools/levels/check.js';
import { factsOf } from '../../tools/levels/facts.js';
import { loadDrafts } from '../../tools/levels/load.js';
import { play, solved, withFewSides } from '../../tools/levels/play.js';
import { playableDrafts } from '../drafts.js';
import { rangeOf, roleFaults, roleOf } from '../../tools/levels/roles.js';
import { SNOWY, THINK, TWIST, USE } from './boards.mjs';

/** The names of the rules that refuse `level`, checked beside `others`. */
function refusedBy(level, others = []) {
  const results = checkLevels([...others, level]);
  return new Set(results.filter((r) => r.id === level.id).flatMap((r) => r.failures.map((f) => f.rule)));
}
const textsOf = (level, rule) => analyse(level).failures.filter((f) => f.rule === rule).map((f) => f.text).join();

test('levels 1 to 10 of the reference pass', () => {
  assert.deepEqual(faultLines(checkLevels(TEN)), []);
});

test('the levels made for these tests pass, alone and beside levels 1 to 10', () => {
  assert.deepEqual(faultLines(checkLevels([...TEN, USE, TWIST, THINK, SNOWY])), []);
});

test('rule 0: the data itself', () => {
  assert.ok(refusedBy({ ...USE, role: 'peak' }).has('form'));
  assert.ok(refusedBy({ ...USE, place: 'bay' }).has('form'));
  assert.ok(refusedBy({ ...USE, dots: 3 }).has('form'));
  assert.ok(refusedBy({ ...USE, rows: ['r.yr', 'ryr', 'ybrr', 'b...', '.b..'] }).has('form'));
  assert.ok(refusedBy({ ...SNOWY, id: 11, place: 'floe' }).has('form'), 'snow before the part that brings it');
  assert.ok(refusedBy(USE, [USE]).has('form'), 'two levels with one number');
});

test('rule 1: it stands still at the start', () => {
  assert.ok(refusedBy({ ...USE, rows: ['r.yr', 'ryr.', 'yrrr', 'b...', '.b..'] }).has('still'));
});

test('rule 2: the plan wins, is a shortest way and names Pip only where it has to', () => {
  const says = (plan) => textsOf({ ...THINK, plan }, 'plan');
  assert.match(says(THINK.plan.slice(1)), /is not allowed|does not win/);
  assert.match(says(THINK.plan.slice(0, 2)), /does not win/);
  assert.match(says([]), /does not win/);
  // Pip is named on a move that either side would win
  const named = USE.plan.map((move) => ({ pip: 'right', ...move }));
  assert.match(textsOf({ ...USE, plan: named }, 'plan'), /names Pip's side, but either side wins/);
  // nobody can win this one
  assert.match(textsOf({ ...USE, rows: ['r...', '....', 'y...', '....', '...r'], plan: [] }, 'plan'), /cannot be won/);
});

test('rule 3: every idea counts', () => {
  // everybody of level 1 dives at once, so nobody ever comes to the snow
  const snow = { ...TEN[0], id: 21, place: 'slide', lesson: undefined, floor: ['....', '....', '...~'] };
  assert.match(textsOf(snow, 'idea'), /without snow it goes the same way/);
});

test('rule 4: Pip has to walk', () => {
  // in a choice he has to, and this floe never needs it
  assert.ok(refusedBy({ ...USE, id: 14, role: 'choice', dots: 2 }).has('walk'));
});

test('rule 5: the range of the role, and a level that says why it stays just outside', () => {
  assert.ok(refusedBy({ ...TEN[0], id: 12, lesson: undefined, role: 'use' }).has('role'), 'a quarter full is not a use');
  const facts = { swaps: 2, wins: 1, wins2: 1, full: 0.63, dead: 0, chain: 1, wrong: 0 };
  const [fault] = roleFaults('use', 2, facts);
  assert.equal(fault.just, true, 'three points over');
  assert.equal(roleFaults('use', 2, { ...facts, full: 0.7 })[0].just, false);
  assert.deepEqual(roleFaults('use', 1, { ...facts, full: 0.9 }), [], 'part 1 keeps the approved levels');

  // one spot less to stand on makes USE 9 of 14 full, a little too full
  const tight = { ...USE, floor: ['....', '....', '....', '....', 'x...'] };
  const over = (level) => analyse(level).failures.filter((f) => f.rule === 'role');
  assert.ok(over(tight).some((f) => /full/.test(f.text) && f.just));
  const told = analyse({ ...tight, outside: 'a reason' });
  assert.ok(told.notes.some((note) => note.startsWith('just outside, and stays') && note.includes('full')));
  assert.ok(!over({ ...tight, outside: 'a reason' }).some((f) => /full/.test(f.text)));
  assert.ok(analyse({ ...USE, outside: 'a reason' }).notes.some((note) => note.includes('not just outside')));
});

test('rule 6: not too many dead positions, and `outside` never excuses it', () => {
  assert.ok(refusedBy({ ...TEN[5], id: 11, role: 'show', dots: 1, lesson: undefined, outside: 'a reason' }).has('dead'));
});

test('rule 7: each hat fits in rows of three, and a hole has one too many', () => {
  assert.ok(refusedBy({ ...TWIST, rows: ['.rbgg.', 'grb.b.', 'r..r..'] }).has('hats'));
  const hole = EXAMPLES.find((level) => level.id === 91);
  assert.ok(!refusedBy(hole).has('hats'));
  assert.ok(refusedBy({ ...hole, rows: ['...b.', '...y.', 'yr.rb', '..ryy'] }).has('hats'), 'nobody has no two friends');
});

test('rule 8: not too alike, also mirrored and with other hats', () => {
  const hats = { r: 'y', y: 'b', b: 'g', g: 'r', '.': '.' };
  const turned = {
    ...USE, id: 22, place: 'slide', pip: 'left', plan: [{ a: 14, b: 15, pip: 'left' }, { a: 9, b: 10 }],
    rows: USE.rows.map((row) => [...row].reverse().map((letter) => hats[letter]).join('')),
  };
  assert.ok(refusedBy(turned, [USE]).has('alike'), faultLines(checkLevels([USE, turned])).join('\n'));
  assert.ok(!refusedBy(USE, [turned]).has('alike'), 'the later level is the one to change');
});

test('rule 9: no two levels in a row with the same size and number of hats', () => {
  assert.ok(refusedBy({ ...USE, id: 13, role: 'twist', dots: 2 }, [USE]).has('neighbour'));
});

test('rule 10: it fits the screen and the lane', () => {
  assert.match(textsOf({ ...USE, rows: ['rr.r', '....'], plan: [] }, 'fits'), /not a size of the game/);
  assert.match(textsOf({ ...USE, floor: ['.x..', '....', '....', '....', '....'] }, 'fits'), /corner/);
  assert.match(textsOf({ ...TEN[9], rows: ['byg.g', 'rgyrr', 'rybby', 'bbggy', 'rryry'] }, 'fits'), /at most 19/);
});

test('rule 11: two ideas at most, three only in the last feasts', () => {
  const three = { ...USE, id: 68, place: 'crystal', role: 'think', dots: 2, four: true, floor: ['.~..', '....', '....', '....', '....'] };
  assert.ok(refusedBy(three).has('ideas'));
  assert.ok(!refusedBy({ ...three, id: 200, place: 'party', role: 'feast', dots: 1 }).has('ideas'));
});

test('every rule of the level plan has its name', () => {
  assert.deepEqual(Object.values(RULES).map((name) => Number(name.split(' ')[0])).sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
});

test('the roles and ranges follow the level plan', () => {
  assert.equal(TEN.map((level) => roleOf(level.id)).join(), TEN.map((level) => level.role).join());
  assert.equal(roleOf(18), 'think');
  assert.deepEqual(rangeOf('think', 2).wins, [0.4, 0.67]);
  assert.deepEqual(rangeOf('think', 20).wins, [0.33, 0.55]);
  assert.deepEqual(rangeOf('peak', 2).wins, [0.22, 0.45]);
  assert.deepEqual(rangeOf('peak', 20).wins, [0.12, 0.35]);
});

/** The numbers of `node docs/reference/rules/check.mjs`, from its own functions. */
function reference(level) {
  const study = R.study(old(level));
  let state = old(level);
  let chain = 0;
  for (const { a, b, pip } of level.plan) {
    const next = R.settle({ ...R.swapped(state, a, b), ...(pip ? { pip: pip === 'left' ? -1 : 1 } : {}) });
    chain = Math.max(chain, next.film.length / 2);
    state = next.s;
  }
  return { swaps: study.len < 99 ? study.len : null, wins: study.see[1], wins2: study.see[2], dead: study.dead, positions: study.states, chain };
}

test('the simulated player gets the numbers of the reference exactly', () => {
  // a draft that today's rule cannot win has no plan, and no number of swaps in either
  const can = new Map(playableDrafts().map((level) => [level.id, level]));
  for (const level of [...TEN, ...EXAMPLES, ...loadDrafts().map((one) => can.get(one.id) ?? { ...one, plan: [] })]) {
    const mine = factsOf(level, solved(level));
    for (const [name, value] of Object.entries(reference(level))) {
      assert.ok(Math.abs(mine[name] - value) < 1e-12, `level ${level.id}: ${name} is ${mine[name]}, the reference says ${value}`);
    }
  }
});

test('the plans of the drafts still win with Pip named only where it matters', () => {
  // those that today's rule can win: the drafts were made for the rule of the first version
  const can = playableDrafts();
  assert.ok(can.length > 100, `${can.length}`);
  assert.deepEqual(can.filter((level) => !play(level, withFewSides(level, level.plan)).won).map((level) => level.id), []);
});

test('200 levels are checked in under a minute', () => {
  const started = performance.now();
  assert.equal(checkLevels(loadDrafts()).length, 200);
  assert.ok(performance.now() - started < 60_000);
});
