/** What Pip says in a level with a frozen penguin, in the real game screen. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { LEVELS } from '../../../../src/levels/part-01.js';
import { frozen } from '../../../../src/ui/play/ideas/frozen.js';
import { arrived } from '../coach-harness.js';

const fiftyOne = EXAMPLES.find((level) => level.id === 51);
const levels = [...LEVELS, fiftyOne];
const cube = fiftyOne.rows.join('').search(/[RYBG]/);

test('he says at the start to jump beside the ice, and that somebody is free again', async () => {
  const at = await arrived(51, { levels });
  assert.equal(at.said(), 'Jump right beside the ice!');
  const [{ a, b }] = fiftyOne.plan;
  await at.swap(a, b);
  assert.equal(at.said(), 'Melted! Back in the game.');
});

test('a tap on the frozen one says why it does not move', async () => {
  const at = await arrived(51, { levels });
  at.tap({ spot: cube });
  assert.equal(at.said(), 'Brr, frozen. Jump right beside it.');
});

test('only a level with a capital letter has this idea', () => {
  assert.ok(frozen.uses(fiftyOne));
  assert.ok(LEVELS.every((level) => !frozen.uses(level)));
});
