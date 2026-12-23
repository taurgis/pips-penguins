/** That what each level of part 17 is made of is also seen in its plan, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { stageOf } from '../../src/render/swim/index.js';
import { LEVELS } from '../../src/levels/part-17.js';
import { checkLevels } from '../../tools/levels/check.js';
import { play } from '../../tools/levels/play.js';
import { onBoard, playOut, run } from '../render/scene/fake.js';
import { standsAs } from '../render/scene/wrong.js';

const level = (id) => LEVELS[id - 161];
/** Every step of every chain of the level's plan. */
const links = (one) => play(one, one.plan).turns.flatMap((turn) => turn.links);
const slides = (one) => links(one).flatMap((link) => link.slides);

test('all ten pass the whole level check', () => {
  const faulted = checkLevels(LEVELS).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('level 161, the show: the first swap already ends a slide in the snow', () => {
  const one = level(161);
  const floor = one.floor.join('');
  const [first] = play(one, one.plan).turns;
  assert.ok(first.links.some((link) => link.slides.some((slide) => floor[slide.to] === '~')));
});

test('levels 162, 167 and 168: the floe also tips to the front or the back', () => {
  for (const id of [162, 167, 168]) {
    assert.ok(links(level(id)).some((link) => link.tips.some((tip) => tip === 'front' || tip === 'back')), `level ${id}`);
  }
});

test('levels 167 and 168: somebody drops through the hole, and the sea elephant holds its side', () => {
  assert.ok(slides(level(167)).some((slide) => slide.gone));
  assert.ok(links(level(168)).some((link) => link.held.includes('elephant')));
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
