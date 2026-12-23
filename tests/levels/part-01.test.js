/** What docs/onboarding.md section 6 asks of the first ten levels, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, moves, start } from '../../src/core/rules.js';
import { LEVELS } from '../../src/levels/part-01.js';
import { LEVELS as SKETCH } from '../../docs/reference/rules/levels.mjs';
import { checkLevels } from '../../tools/levels/check.js';
import { play, solved } from '../../tools/levels/play.js';

const level = (id) => LEVELS[id - 1];

/** Every position that can be reached from the start. */
function positions(one) {
  const study = solved(one);
  const seen = new Map();
  const walk = (state) => {
    const key = JSON.stringify([state.spots, state.ice]);
    if (seen.has(key)) return;
    seen.set(key, state);
    for (const move of moves(one, state)) walk(act(one, state, move).state);
  };
  walk(start(one));
  return { study, all: [...seen.values()] };
}

test('the ten levels are those of the sketch that was approved', () => {
  assert.deepEqual(LEVELS, SKETCH);
});

test('all ten pass the whole level check', () => {
  const faulted = checkLevels(LEVELS).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('levels 1 and 2: the first swap that is possible wins', () => {
  for (const id of [1, 2]) {
    const state = start(level(id));
    const first = moves(level(id), state);
    assert.ok(first.length >= 1);
    for (const move of first) assert.equal(act(level(id), state, move).won, true, `level ${id}, ${move.a}-${move.b}`);
  }
});

test('level 3: it leans three times, never twice in a row to one side, and no position is dead', () => {
  const { turns, won } = play(level(3), level(3).plan);
  assert.ok(won);
  const tips = turns.flatMap((turn) => turn.links.flatMap((link) => link.tips)).filter(Boolean);
  assert.equal(tips.length, 3);
  tips.slice(1).forEach((tip, i) => assert.notEqual(tip, tips[i]));
  const { study, all } = positions(level(3));
  for (const state of all) assert.equal(study.hopeless(state), false);
});

test('level 4: it can become hopeless, and one step back after that swap can always win', () => {
  const { study, all } = positions(level(4));
  assert.ok(all.some((state) => study.hopeless(state)));
  /** How many swaps can still be made from a dead position, the longest way. */
  const deeper = (state) => Math.max(0, ...moves(level(4), state).map((move) => 1 + deeper(act(level(4), state, move).state)));
  // from a live position one swap may lose it, and at most one more can be made after that:
  // so one step back mends it at once, and two always do
  for (const state of all.filter((one) => !study.hopeless(one))) {
    for (const move of moves(level(4), state)) {
      const next = act(level(4), state, move).state;
      if (study.hopeless(next)) assert.ok(deeper(next) <= 1);
    }
  }
});

test('level 7: a dive leaves the floe level, and without that it takes more swaps', () => {
  const { turns, won } = play(level(7), level(7).plan);
  assert.ok(won);
  assert.ok(turns.some((turn) => turn.links.some((link) => link.tips.every((tip) => tip === null))));
  // no way of the same length in which every dive leans the floe
  const leaning = (state, left) => {
    if (!left) return false;
    return moves(level(7), state).some((move) => {
      const turn = act(level(7), state, move);
      if (turn.links.some((link) => link.tips.every((tip) => tip === null))) return false;
      return turn.won || leaning(turn.state, left - 1);
    });
  };
  assert.equal(leaning(start(level(7)), level(7).plan.length), false);
});
