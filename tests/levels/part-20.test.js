/** That what each level of part 20 is made of is also seen in its plan, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { stageOf } from '../../src/render/swim/index.js';
import { LEVELS } from '../../src/levels/part-20.js';
import { checkLevels } from '../../tools/levels/check.js';
import { play } from '../../tools/levels/play.js';
import { onBoard, playOut, run } from '../render/scene/fake.js';
import { standsAs } from '../render/scene/wrong.js';

const level = (id) => LEVELS[id - 191];
/** Every step of every chain of the level's plan. */
const links = (one) => play(one, one.plan).turns.flatMap((turn) => turn.links);
const slides = (one) => links(one).flatMap((link) => link.slides);

test('all ten pass the whole level check', () => {
  const faulted = checkLevels(LEVELS).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('levels 193 and 200: the floe tips to the front or the back', () => {
  for (const id of [193, 200]) {
    assert.ok(links(level(id)).some((link) => link.tips.some((tip) => tip === 'front' || tip === 'back')), `level ${id}`);
  }
});

test('levels 194 and 199: somebody drops through the hole', () => {
  for (const id of [194, 199]) assert.ok(slides(level(id)).some((slide) => slide.gone), `level ${id}`);
});

test('level 200, the end of the journey: a chain of four or more', () => {
  const turns = play(level(200), level(200).plan).turns;
  assert.ok(turns.some((turn) => turn.links.length >= 4));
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
