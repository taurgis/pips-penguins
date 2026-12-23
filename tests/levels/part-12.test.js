/** What docs/onboarding.md section 5 asks of level 111, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { crewOf } from '../../src/core/board.js';
import { LEVELS } from '../../src/levels/part-12.js';
import { checkLevels } from '../../tools/levels/check.js';
import { toolIdeasOf } from '../../tools/levels/ideas/index.js';
import { firstSwaps, play } from '../../tools/levels/play.js';
import { playedOnBoard } from './on-board.js';

test('all ten pass the whole level check', () => {
  assert.deepEqual(checkLevels(LEVELS).filter((result) => result.failures.length), []);
});

test('level 111: nothing but the rainbow hat, no wrong first swap, and it helps a pair at once', () => {
  const [one] = LEVELS;
  assert.equal(one.lesson?.idea, 'rainbow');
  assert.deepEqual(toolIdeasOf(one).map((idea) => idea.name), ['rainbow']);
  assert.equal(firstSwaps(one).wrong, 0);
  const crew = crewOf(one);
  const hats = play(one, one.plan).turns[0].links[0].out.map(({ id }) => crew[id].hat);
  assert.ok(hats.includes('rainbow'));
  assert.ok(hats.filter((hat) => hat !== 'rainbow').length >= 2);
});

test('every plan played through the board leaves everybody where the state says', () => playedOnBoard(LEVELS));
