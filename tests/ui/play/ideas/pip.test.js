/** What Pip says in a level where he helps, in the real game screen. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { LEVELS } from '../../../../src/levels/part-01.js';
import { arrived } from '../coach-harness.js';

const eleven = EXAMPLES.find((level) => level.id === 11);
const levels = [...LEVELS, eleven];

test('at the start he says what he does; a child that waits hears how to make him walk', async () => {
  const at = await arrived(11, { levels });
  assert.equal(at.said(), 'I’ll hold this side down!');
  at.wait(9);
  assert.equal(at.said(), 'Tap me and I’ll walk.');
  assert.deepEqual(at.hand(), { pip: null });
});

test('a child that has made him walk is not told how', async () => {
  const at = await arrived(11, { levels });
  at.tap({ pip: 'left' });
  at.wait(9);
  assert.equal(at.said(), 'I’ll hold this side down!');
  assert.equal(at.hand(), null);
});
