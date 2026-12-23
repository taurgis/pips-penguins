/** What docs/onboarding.md section 5 asks of the levels with the ice block, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS as PART_01 } from '../../src/levels/part-01.js';
import { LEVELS as PART_02 } from '../../src/levels/part-02.js';
import { LEVELS as PART_03 } from '../../src/levels/part-03.js';
import { LEVELS } from '../../src/levels/part-04.js';
import { checkLevels } from '../../tools/levels/check.js';
import { firstSwaps, play } from '../../tools/levels/play.js';
import { playedOnBoard } from './on-board.js';

test('all ten pass the whole level check, together with parts 1 to 3', () => {
  const faulted = checkLevels([...PART_01, ...PART_02, ...PART_03, ...LEVELS]).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('level 31: nothing but the block, no wrong first swap, and a row forms where it stops somebody', () => {
  const [one] = LEVELS;
  assert.equal(one.lesson?.idea, 'block');
  assert.equal(one.pip, undefined);
  assert.equal(firstSwaps(one).wrong, 0);
  const block = one.floor?.join('').indexOf('#') ?? -1;
  const links = play(one, one.plan).turns[0].links;
  const stopped = links.findIndex((link) => link.slides.some((slide) => slide.to === block + 1));
  assert.ok(stopped >= 0, 'somebody slides against the block');
  assert.ok(links.slice(stopped + 1).some((link) => link.out.some((gone) => gone.spot === block + 1)));
});

test('every plan played through the board leaves everybody where the state says', () => playedOnBoard(LEVELS));
