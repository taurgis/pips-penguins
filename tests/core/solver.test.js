import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as R from '../../docs/reference/rules/rules.mjs';
import { old } from '../../docs/reference/rules/form.mjs';
import { EXAMPLES, LEVELS } from '../../docs/reference/rules/levels.mjs';
import { codesOf } from '../../src/core/board.js';
import { act, isWon, start } from '../../src/core/rules.js';
import { createStudy } from '../../src/core/solver.js';
import { positions, randomLevel } from './boards.mjs';

const drafts = (name) => JSON.parse(readFileSync(new URL(`../../docs/reference/level-variety/data/${name}.json`, import.meta.url), 'utf8'));
const PLANNED = [...LEVELS, ...EXAMPLES];
/** Boards that were drafted before the heavier side sank: their plans are old, their positions are not. */
const DRAFTS = [...drafts('levels200'), ...drafts('plain200')];

/** How long the study’s own way is, or 99 where there is none, after playing it. */
function ownWay(level) {
  const way = createStudy(level).plan(start(level));
  if (!way) return 99;
  let state = start(level);
  for (const move of way) state = act(level, state, move).state;
  assert.ok(isWon(level, state), `level ${level.id} ${level.rows}: the way wins`);
  return way.length;
}

test('every plan of the reference is a shortest way, and so is the study’s own, on the drafts too', () => {
  for (const level of PLANNED) assert.equal(ownWay(level), level.plan.length, `level ${level.id} ${level.rows}`);
  for (const level of DRAFTS) assert.equal(ownWay(level), R.study(old(level)).len, `draft ${level.id} ${level.rows}`);
});

test('the simulated player, the dead share and the number of positions are those of the reference', () => {
  for (const level of [...PLANNED, ...DRAFTS]) {
    const study = createStudy(level);
    const theirs = R.study(old(level));
    const first = start(level);
    const mine = [study.wins(first, 1), study.wins(first, 2), study.wins(first, 0), study.dead, study.size];
    assert.deepEqual(mine, [theirs.see[1], theirs.see[2], theirs.see[0], theirs.dead, theirs.states], `level ${level.id} ${level.rows}`);
  }
});

const SIDE = { left: -1, right: 1 };

test('whether a position can still be won is what the reference says, on 5,000 random boards', () => {
  let winnable = 0;
  for (let seed = 0; seed < 5000; seed += 1) {
    const level = randomLevel(seed);
    const study = createStudy(level);
    const theirs = R.study(old(level));
    const all = positions(level);
    while (!study.run(100));
    assert.equal(study.size, theirs.states, `seed ${seed}: positions`);
    assert.equal(study.dead, theirs.dead, `seed ${seed}: dead`);
    for (const { state } of all) {
      const s = { ...old(level), c: codesOf(level, state), ...(state.pip ? { pip: SIDE[state.pip] } : {}) };
      const lost = theirs.go(s).len >= 99;
      if (study.hopeless(state) !== lost) assert.fail(`seed ${seed} at ${s.c}: hopeless is not ${lost}`);
      if (!lost && state === all[0].state) winnable += 1;
    }
  }
  assert.ok(winnable > 200, `${winnable} of the boards can be won`);
});

test('the answer is not there before the study is done, and it goes on where it stopped', () => {
  const level = LEVELS[8];
  let clock = 0;
  const study = createStudy(level, { now: () => (clock += 1) });
  assert.equal(study.hopeless(start(level)), null);
  let steps = 0;
  while (!study.run(3)) steps += 1;
  assert.ok(steps > 3, `${steps} steps`);
  assert.equal(study.hopeless(start(level)), false);
});

test('without walking Pip stays where the level puts him', () => {
  const level = EXAMPLES[0];
  const still = createStudy(level, { walk: false }).plan(start(level));
  assert.equal(still.length, 3);
  assert.ok(still.every((move) => move.pip === 'right'));
  assert.equal(createStudy(level).plan(start(level)).length, 2);
});

test('a look of 4 ms takes under 8 ms', { skip: !!process.env.CI }, () => {
  let worst = 0;
  for (let seed = 0; seed < 300; seed += 1) {
    const study = createStudy(randomLevel(seed));
    let done = false;
    while (!done) {
      const before = performance.now();
      done = study.run(4);
      worst = Math.max(worst, performance.now() - before);
    }
  }
  assert.ok(worst < 8, `${worst.toFixed(1)} ms`);
});
