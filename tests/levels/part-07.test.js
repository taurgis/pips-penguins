/** What docs/onboarding.md section 5 asks of level 61, beside the level check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { act, moves, start } from '../../src/core/rules.js';
import { LEVELS } from '../../src/levels/part-07.js';
import { checkLevels } from '../../tools/levels/check.js';
import { loadParts } from '../../tools/levels/load.js';
import { play, solved } from '../../tools/levels/play.js';
import { playsThrough } from './through.js';

const level = (id) => LEVELS[id - 61];

test('all ten pass the whole level check, together with the parts before', async () => {
  const earlier = (await loadParts()).levels.filter((one) => one.id < 61);
  const faulted = checkLevels([...earlier, ...LEVELS]).filter((result) => result.id >= 61 && result.failures.length);
  assert.deepEqual(faulted, []);
});

test('level 61: the first jump is from the back row and tips to the front, and no first swap is wrong', () => {
  const one = level(61);
  assert.equal(one.lesson?.idea, 'four');
  assert.equal(play(one, one.plan).turns[0].links[0].tips[0], 'front');
  const study = solved(one);
  for (const move of moves(one, start(one))) assert.notEqual(study.plan(act(one, start(one), move).state), null);
});

test('every plan played through the board leaves everybody where the state says', () => playsThrough(LEVELS));
