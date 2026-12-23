/** What docs/level-plan.md section 2 asks of part 11, beside the level check: nothing new. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/part-11.js';
import { checkLevels } from '../../tools/levels/check.js';
import { loadParts } from '../../tools/levels/load.js';
import { play } from '../../tools/levels/play.js';
import { playsThrough } from './through.js';

test('all ten pass the whole level check, together with every part before them', async () => {
  const before = (await loadParts()).levels.filter((level) => level.id <= 110);
  assert.deepEqual(checkLevels(before).filter((result) => result.id > 100 && result.failures.length), []);
});

test('the hole never comes with Pip, and no level of the part teaches anything', () => {
  for (const one of LEVELS) {
    assert.ok(!(one.pip && one.floor?.join('').includes('o')), `level ${one.id}`);
    assert.equal(one.lesson, undefined, `level ${one.id}`);
  }
});

test('in every level of the part the floe tips at least once', () => {
  for (const one of LEVELS) {
    assert.ok(play(one, one.plan).turns.some((turn) => turn.links.some((link) => link.tips.some(Boolean))), `level ${one.id}`);
  }
});

test('every plan played through the board leaves everybody where the state says', () => playsThrough(LEVELS));
