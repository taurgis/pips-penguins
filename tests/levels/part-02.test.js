/** What docs/onboarding.md section 5 asks of the levels with Pip, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, moves, start } from '../../src/core/rules.js';
import { stageOf } from '../../src/render/swim/index.js';
import { LEVELS as PART_01 } from '../../src/levels/part-01.js';
import { LEVELS } from '../../src/levels/part-02.js';
import { checkLevels } from '../../tools/levels/check.js';
import { play, solved } from '../../tools/levels/play.js';
import { onBoard, playOut, run } from '../render/scene/fake.js';
import { standsAs } from '../render/scene/wrong.js';

const level = (id) => LEVELS[id - 11];

/** The numbers of the swaps before which the plan lets Pip walk. */
function walks(one) {
  let side = one.pip;
  return one.plan.flatMap((move, i) => {
    if (!move.pip || move.pip === side) return [];
    side = move.pip;
    return [i];
  });
}

test('all ten pass the whole level check, together with part 1', () => {
  const faulted = checkLevels([...PART_01, ...LEVELS]).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('level 11: Pip holds at the first jump, and after it the floe leans', () => {
  const one = level(11);
  assert.equal(one.lesson?.idea, 'pip');
  assert.deepEqual(walks(one), []);
  const { turns } = play(one, one.plan);
  assert.ok(turns[0].links[0].held.includes('pip'));
  assert.ok(turns.slice(1).some((turn) => turn.links.some((link) => link.tips.some(Boolean) && link.slides.length)));
  // nothing goes badly wrong: every swap that counts at the start can still be won
  const study = solved(one);
  for (const move of moves(one, start(one))) assert.notEqual(study.plan(act(one, start(one), move).state), null);
});

test('from level 12 on the plans let him walk, never before the first swap, except in the breather', () => {
  for (const one of LEVELS.slice(1)) {
    const when = walks(one);
    assert.equal(when.includes(0), false, `level ${one.id}`);
    assert.ok(one.id === 15 || when.length, `level ${one.id}`);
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
