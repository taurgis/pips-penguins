/** What Pip says in a level where the floe also tips to the front and the back. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { act, start } from '../../../../src/core/rules.js';
import { LEVELS } from '../../../../src/levels/part-01.js';
import { four } from '../../../../src/ui/play/ideas/four.js';
import { arrived } from '../coach-harness.js';

const sixtyOne = EXAMPLES.find((level) => level.id === 61);
const levels = [...LEVELS, sixtyOne];

test('he says at the start that it now tips four ways', async () => {
  const at = await arrived(61, { levels });
  assert.equal(at.said(), 'Now it tips four ways.');
});

test('after a turn he names the way to the front or the back, and nothing for left and right', () => {
  assert.ok(four.uses(sixtyOne));
  assert.ok(LEVELS.every((level) => !four.uses(level)));
  let state = start(sixtyOne);
  const said = [];
  for (const move of sixtyOne.plan) {
    const turn = act(sixtyOne, state, move);
    const tips = turn.links.flatMap((link) => link.tips);
    const line = four.turned?.(turn, sixtyOne);
    if (tips.some((tip) => tip === 'front' || tip === 'back')) {
      assert.ok(line && line.key in four.messages.en);
      said.push(line.key);
    } else assert.equal(line, null);
    state = turn.state;
  }
  assert.ok(said.length, 'the first level with this idea shows it');
});
