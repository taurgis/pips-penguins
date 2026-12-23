/** What Pip says about the rainbow hat. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { crewOf } from '../../../../src/core/board.js';
import { act, start } from '../../../../src/core/rules.js';
import { rainbow } from '../../../../src/ui/play/ideas/rainbow.js';
import { at, OWN } from './i5.js';

const LEVEL = OWN[0];

test('at the start he says what the hat does', async () => {
  const game = await at(111);
  assert.equal(game.said(), 'That hat goes with everyone.');
});

test('after a swap he says it again exactly when the hat was in a row', () => {
  assert.ok(rainbow.uses(LEVEL));
  const star = crewOf(LEVEL).findIndex((figure) => figure.hat === 'rainbow');
  let state = start(LEVEL);
  let helped = 0;
  for (const move of LEVEL.plan) {
    const turn = act(LEVEL, state, move);
    const dived = turn.links.some((link) => link.out.some(({ id }) => id === star));
    assert.equal(rainbow.turned(turn, LEVEL)?.key ?? null, dived ? 'say' : null);
    helped += dived ? 1 : 0;
    state = turn.state;
  }
  assert.equal(helped, 1);
});
