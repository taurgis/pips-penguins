/** Levels 71 to 80 beside the check of every part (docs/level-plan.md section 6). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/part-08.js';
import { checkLevels } from '../../tools/levels/check.js';
import { loadParts } from '../../tools/levels/load.js';
import { playsThrough } from './through.js';

test('all ten pass the whole level check, together with the parts before', async () => {
  const earlier = (await loadParts()).levels.filter((one) => one.id < 71);
  const faulted = checkLevels([...earlier, ...LEVELS]).filter((result) => result.id >= 71 && result.failures.length);
  assert.deepEqual(faulted, []);
});

test('every plan played through the board leaves everybody where the state says', () => playsThrough(LEVELS));
