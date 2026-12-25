/** What docs/onboarding.md section 5 asks of the levels with the sea elephant, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/part-09.js';
import { checkLevels } from '../../tools/levels/check.js';
import { loadParts } from '../../tools/levels/load.js';
import { firstSwaps, play } from '../../tools/levels/play.js';
import { playsThrough } from './through.js';

test('all ten pass the whole level check, together with every part before them', async () => {
  const before = (await loadParts()).levels.filter((level) => level.id <= 90);
  assert.deepEqual(checkLevels(before).filter((result) => result.id > 80 && result.failures.length), []);
});

test('level 81: nothing but the sea elephant, no wrong first swap, and by the second one its weight takes the floe down', () => {
  const [one] = LEVELS;
  assert.equal(one.lesson?.idea, 'elephant');
  assert.equal(one.pip, undefined);
  assert.equal(firstSwaps(one).wrong, 0);
  assert.ok(play(one, one.plan).turns.slice(0, 2).some((turn) => turn.links.some((link) => link.pulled.some(Boolean))));
});

test('every plan played through the board leaves everybody where the state says', () => playsThrough(LEVELS));
