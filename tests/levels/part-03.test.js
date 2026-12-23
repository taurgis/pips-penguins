/** What docs/onboarding.md section 5 asks of the levels with fresh snow, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS as PART_01 } from '../../src/levels/part-01.js';
import { LEVELS as PART_02 } from '../../src/levels/part-02.js';
import { LEVELS } from '../../src/levels/part-03.js';
import { checkLevels } from '../../tools/levels/check.js';
import { firstSwaps, play } from '../../tools/levels/play.js';
import { playedOnBoard } from './on-board.js';

test('all ten pass the whole level check, together with parts 1 and 2', () => {
  const faulted = checkLevels([...PART_01, ...PART_02, ...LEVELS]).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('level 21: nothing but snow, no wrong first swap, and somebody stays in it while others go on', () => {
  const [one] = LEVELS;
  assert.equal(one.lesson?.idea, 'snow');
  assert.equal(one.pip, undefined);
  assert.equal(firstSwaps(one).wrong, 0);
  const floor = one.floor?.join('') ?? '';
  const { slides } = play(one, one.plan).turns[0].links[0];
  assert.ok(slides.some((slide) => floor[slide.to] === '~'));
  assert.ok(slides.some((slide) => floor[slide.to] !== '~'));
});

test('every plan played through the board leaves everybody where the state says', () => playedOnBoard(LEVELS));
