/** What docs/level-plan.md says part 5 brings back, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS as PART_01 } from '../../src/levels/part-01.js';
import { LEVELS as PART_02 } from '../../src/levels/part-02.js';
import { LEVELS as PART_03 } from '../../src/levels/part-03.js';
import { LEVELS as PART_04 } from '../../src/levels/part-04.js';
import { LEVELS } from '../../src/levels/part-05.js';
import { checkLevels } from '../../tools/levels/check.js';
import { toolIdeasOf } from '../../tools/levels/ideas/index.js';
import { playedOnBoard } from './on-board.js';

test('all ten pass the whole level check, together with parts 1 to 4', () => {
  const earlier = [...PART_01, ...PART_02, ...PART_03, ...PART_04];
  const faulted = checkLevels([...earlier, ...LEVELS]).filter((result) => result.failures.length);
  assert.deepEqual(faulted, []);
});

test('nothing is new: Pip with snow, the block with snow and Pip with the block all come back', () => {
  const sets = new Set(LEVELS.map((level) => toolIdeasOf(level).map((idea) => idea.name).sort().join('+')));
  for (const wanted of ['pip+snow', 'block+snow', 'block+pip']) assert.ok(sets.has(wanted), wanted);
  assert.ok(LEVELS.every((level) => !level.lesson));
});

test('every plan played through the board leaves everybody where the state says', () => playedOnBoard(LEVELS));
