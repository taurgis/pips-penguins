/** What docs/onboarding.md section 5 asks of level 51, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, moves, start } from '../../src/core/rules.js';
import { LEVELS } from '../../src/levels/part-06.js';
import { checkLevels } from '../../tools/levels/check.js';
import { loadParts } from '../../tools/levels/load.js';
import { play, solved } from '../../tools/levels/play.js';
import { playsThrough } from './through.js';

const level = (id) => LEVELS[id - 51];

test('all ten pass the whole level check, together with the parts before', async () => {
  const earlier = (await loadParts()).levels.filter((one) => one.id < 51);
  const faulted = checkLevels([...earlier, ...LEVELS]).filter((result) => result.id >= 51 && result.failures.length);
  assert.deepEqual(faulted, []);
});

test('level 51: the first jump melts the ice, and no first swap is wrong', () => {
  const one = level(51);
  assert.equal(one.lesson?.idea, 'frozen');
  assert.ok(play(one, one.plan).turns[0].links.some((link) => link.thaw.length));
  const study = solved(one);
  for (const move of moves(one, start(one))) assert.notEqual(study.plan(act(one, start(one), move).state), null);
});

test('every plan played through the board leaves everybody where the state says', () => playsThrough(LEVELS));
