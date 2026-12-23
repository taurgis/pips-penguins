/** Levels 121 to 130: the level check and every plan on the board. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/part-13.js';
import { checkLevels } from '../../tools/levels/check.js';
import { playedOnBoard } from './on-board.js';

test('all ten pass the whole level check', () => {
  assert.deepEqual(checkLevels(LEVELS).filter((result) => result.failures.length), []);
});

test('every plan played through the board leaves everybody where the state says', () => playedOnBoard(LEVELS));
