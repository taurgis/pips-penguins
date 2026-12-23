/** That what each level of part 19 is made of is also seen in its plan, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { stageOf } from '../../src/render/swim/index.js';
import { LEVELS } from '../../src/levels/part-19.js';
import { checkLevels } from '../../tools/levels/check.js';
import { play } from '../../tools/levels/play.js';
import { onBoard, playOut, run } from '../render/scene/fake.js';
import { standsAs } from '../render/scene/wrong.js';

const level = (id) => LEVELS[id - 181];
/** Every step of every chain of the level's plan. */
const links = (one) => play(one, one.plan).turns.flatMap((turn) => turn.links);
const slides = (one) => links(one).flatMap((link) => link.slides);

test('all ten pass the whole level check', () => {
  const faulted = checkLevels(LEVELS).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('levels 181 and 185: the floe tips to the front or the back', () => {
  for (const id of [181, 185]) {
    assert.ok(links(level(id)).some((link) => link.tips.some((tip) => tip === 'front' || tip === 'back')), `level ${id}`);
  }
});

test('level 182: somebody ends a slide in the snow', () => {
  const floor = level(182).floor.join('');
  assert.ok(slides(level(182)).some((slide) => floor[slide.to] === '~'));
});

test('levels 183 and 187: somebody drops through the hole', () => {
  for (const id of [183, 187]) assert.ok(slides(level(id)).some((slide) => slide.gone), `level ${id}`);
});

test('level 189: the sea elephant holds its side', () => {
  assert.ok(links(level(189)).some((link) => link.held.includes('elephant')));
});

test('level 185: one swap, and a chain', () => {
  const { turns } = play(level(185), level(185).plan);
  assert.equal(turns.length, 1);
  assert.ok(turns[0].links.length >= 3);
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
