/** That what each level of part 18 is made of is also seen in its plan, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { stageOf } from '../../src/render/swim/index.js';
import { LEVELS } from '../../src/levels/part-18.js';
import { checkLevels } from '../../tools/levels/check.js';
import { play } from '../../tools/levels/play.js';
import { onBoard, playOut, run } from '../render/scene/fake.js';
import { standsAs } from '../render/scene/wrong.js';

const level = (id) => LEVELS[id - 171];
/** Every step of every chain of the level's plan. */
const links = (one) => play(one, one.plan).turns.flatMap((turn) => turn.links);
const slides = (one) => links(one).flatMap((link) => link.slides);

test('all ten pass the whole level check', () => {
  const faulted = checkLevels(LEVELS).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('level 171, the show: one of the first two swaps ends a slide in the snow', () => {
  const one = level(171);
  const floor = one.floor.join('');
  const turns = play(one, one.plan).turns.slice(0, 2);
  assert.ok(turns.some((turn) => turn.links.some((link) => link.slides.some((slide) => floor[slide.to] === '~'))));
});

test('levels 176 and 180: the floe also tips to the front or the back', () => {
  for (const id of [176, 180]) {
    assert.ok(links(level(id)).some((link) => link.tips.some((tip) => tip === 'front' || tip === 'back')), `level ${id}`);
  }
});

test('levels 172 and 177: somebody drops through the hole', () => {
  for (const id of [172, 177]) assert.ok(slides(level(id)).some((slide) => slide.gone), `level ${id}`);
});

test('level 175: one swap, and a chain of three', () => {
  const { turns } = play(level(175), level(175).plan);
  assert.equal(turns.length, 1);
  assert.equal(turns[0].links.length, 3);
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
