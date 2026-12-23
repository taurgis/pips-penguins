/** What Pip says about the hole, in the real game screen. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { LEVELS } from '../../../../src/levels/part-01.js';
import { hole } from '../../../../src/ui/play/ideas/hole.js';
import { arrived } from '../coach-harness.js';

const ninety = EXAMPLES.find((level) => level.id === 91);
const levels = [...LEVELS, ninety];

test('in the level that brings it he says where the odd one goes', async () => {
  const at = await arrived(91, { levels });
  assert.equal(at.said(), 'One has no match. Through the hole!');
});

test('why nobody can stand there is said once in a level', () => {
  const level = { ...ninety };
  assert.deepEqual(hole.refused('hole', level), { key: 'empty' });
  assert.equal(hole.refused('hole', level), null);
  assert.equal(hole.refused('block', { ...ninety }), null);
});

test('after a plunge and when it is lost because of the hole he has words', () => {
  const turn = (gone) => /** @type {any} */ ({ links: [{ slides: [{ gone }] }] });
  assert.deepEqual(hole.turned(turn(true), ninety), { key: 'in' });
  assert.equal(hole.turned(turn(false), ninety), null);
  assert.deepEqual(hole.hopeless(ninety), { key: 'left' });
  for (const texts of Object.values(hole.messages)) {
    for (const [key, line] of Object.entries(texts)) assert.ok(line.split(' ').length <= (key === 'left' || key === 'say' ? 12 : 6), line);
  }
});
