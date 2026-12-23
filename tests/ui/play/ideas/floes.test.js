/** What Pip says in a level with two floes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { floes } from '../../../../src/ui/play/ideas/floes.js';
import { at, OWN } from './i5.js';

test('at the start he says that each one tips by itself', async () => {
  const game = await at(151);
  assert.equal(game.said(), 'Each one tips by itself.');
});

test('he says it again after a swap that leaned only one', () => {
  assert.ok(floes.uses(OWN[2]));
  const turn = (tips) => /** @type {any} */ ({ links: [{ tips }] });
  assert.equal(floes.turned(turn(['left', null]), OWN[2])?.key, 'say');
  assert.equal(floes.turned(turn(['left', 'right']), OWN[2]), null);
  assert.equal(floes.turned(turn([null, null]), OWN[2]), null);
});
