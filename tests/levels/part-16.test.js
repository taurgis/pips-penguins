/** What docs/onboarding.md section 5 asks of the levels with two floes, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, moves, start } from '../../src/core/rules.js';
import { stageOf } from '../../src/render/swim/index.js';
import { LEVELS } from '../../src/levels/part-16.js';
import { checkLevels } from '../../tools/levels/check.js';
import { play, solved } from '../../tools/levels/play.js';
import { onBoard, playOut, run } from '../render/scene/fake.js';
import { standsAs } from '../render/scene/wrong.js';

const level = (id) => LEVELS[id - 151];
/** Which floes each step of each turn leans, as `[left, right]`. */
const leaning = (one) => play(one, one.plan).turns.map((turn) => turn.links.map((link) => link.tips.map(Boolean)));

test('all ten pass the whole level check', () => {
  const faulted = checkLevels(LEVELS).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('level 151: the first jump leans one floe and not the other, and no first swap is wrong', () => {
  const one = level(151);
  assert.equal(one.lesson?.idea, 'floes');
  assert.deepEqual(leaning(one)[0], [[true, false]]);
  const study = solved(one);
  for (const move of moves(one, start(one))) assert.notEqual(study.plan(act(one, start(one), move).state), null);
});

test('every level has a step in which only one of the two floes leans', () => {
  for (const one of LEVELS) {
    assert.ok(leaning(one).flat().some(([left, right]) => left !== right), `level ${one.id}`);
  }
});

test('every plan played through the board leaves everybody where the state says', async () => {
  for (const one of LEVELS) {
    const { board, session } = onBoard(one);
    const stage = stageOf(one);
    for (const move of one.plan) {
      if (move.pip && session.state.pip !== move.pip) {
        session.walk(move.pip);
        board.walk(move.pip);
      }
      const turn = session.play(move);
      assert.ok(turn, `level ${one.id}: the plan can be played`);
      await playOut(board, turn);
      run(board, 0.1);
      standsAs(stage, board.picture, turn.state.spots, `level ${one.id}, after ${move.a}-${move.b}`);
    }
    assert.ok(session.solved, `level ${one.id}`);
    board.dispose();
  }
});
