/** Every part file there is, live or not, holds its ten levels, and every plan wins. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadParts } from '../../tools/levels/load.js';
import { play } from '../../tools/levels/play.js';

test('every part file holds the levels of its part, and their plans win', async () => {
  const { levels, faults } = await loadParts();
  assert.deepEqual(faults, []);
  assert.deepEqual(levels.filter((level) => !play(level, level.plan).won).map((level) => level.id), []);
});
