/** What docs/onboarding.md section 5 asks of level 131, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { crewOf } from '../../src/core/board.js';
import { LEVELS } from '../../src/levels/part-14.js';
import { checkLevels } from '../../tools/levels/check.js';
import { toolIdeasOf } from '../../tools/levels/ideas/index.js';
import { firstSwaps, play } from '../../tools/levels/play.js';
import { playedOnBoard } from './on-board.js';

test('all ten pass the whole level check', () => {
  assert.deepEqual(checkLevels(LEVELS).filter((result) => result.failures.length), []);
});

/** How far the basket slides in each turn of the plan, to the right counted as more than 0. */
function rides(one) {
  const basket = crewOf(one).findIndex((figure) => figure.kind === 'basket');
  return play(one, one.plan).turns.map((turn) => turn.links
    .flatMap((link) => link.slides.filter((slide) => slide.id === basket))
    .reduce((sum, slide) => sum + slide.to - slide.from, 0));
}

test('level 131: nothing but the basket, no wrong first swap, along with the first dive and back with the next', () => {
  const [one] = LEVELS;
  assert.equal(one.lesson?.idea, 'basket');
  assert.deepEqual(toolIdeasOf(one).map((idea) => idea.name), ['basket']);
  assert.equal(firstSwaps(one).wrong, 0);
  const [first, second] = rides(one);
  assert.ok(first && second && Math.sign(first) !== Math.sign(second));
});

test('the basket is in every level of its first part', () => {
  for (const one of LEVELS) assert.ok(toolIdeasOf(one).some((idea) => idea.name === 'basket'), `level ${one.id}`);
});

test('every plan played through the board leaves everybody where the state says', () => playedOnBoard(LEVELS));
