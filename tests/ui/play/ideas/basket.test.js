/** What Pip says about the fish basket. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { basket } from '../../../../src/ui/play/ideas/basket.js';
import { at, OWN } from './i5.js';

const LEVEL = OWN[1];

test('at the start he asks to slide it, at a tap he says that it only slides', async () => {
  const game = await at(131);
  assert.equal(game.said(), 'Slide my fish to the arrows.');
  game.tap({ spot: [...LEVEL.rows.join('')].indexOf('F') });
  assert.equal(game.said(), 'The basket only slides along.');
});

test('lost because of the basket, he says which way it went wrong', () => {
  assert.ok(basket.uses(LEVEL));
  assert.equal(basket.hopeless(LEVEL).key, 'wrong');
  assert.equal(basket.refused('frozen', LEVEL), null);
});
