/** What Pip says about the sea elephant, in the real game screen. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { LEVELS } from '../../../../src/levels/part-01.js';
import { elephant } from '../../../../src/ui/play/ideas/elephant.js';
import { arrived } from '../coach-harness.js';

const eighty = EXAMPLES.find((level) => level.id === 81);
const levels = [...LEVELS, eighty];

test('in the level that brings it he says that it is far too heavy', async () => {
  const at = await arrived(81, { levels });
  assert.equal(at.said(), 'That one is far too heavy!');
});

test('a tap that cannot move it, and a side that stays down, have their own words', () => {
  assert.deepEqual(elephant.refused('elephant', eighty), { key: 'heavy' });
  assert.equal(elephant.refused('block', eighty), null);
  const turn = (held) => /** @type {any} */ ({ links: [{ held: ['middle'] }, { held }] });
  assert.deepEqual(elephant.turned(turn(['elephant']), eighty), { key: 'held' });
  assert.equal(elephant.turned(turn([null]), eighty), null);
  for (const texts of Object.values(elephant.messages)) {
    assert.deepEqual(Object.keys(texts).sort(), ['heavy', 'held', 'say', 'win']);
    for (const line of Object.values(texts)) assert.ok(line.split(' ').length <= 6, line);
  }
});
