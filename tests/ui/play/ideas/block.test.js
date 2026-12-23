/** What Pip says about ice blocks. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { createSession } from '../../../../src/core/session.js';
import { registerMessages, setLocale, t } from '../../../../src/i18n/index.js';
import { LEVELS } from '../../../../src/levels/part-01.js';
import { block } from '../../../../src/ui/play/ideas/block.js';
import { arrived } from '../coach-harness.js';

const EXAMPLE = EXAMPLES.find((level) => level.id === 31);
const LEVEL = { ...EXAMPLE, id: 11 };
const levels = [...LEVELS, LEVEL];

test('at the start he says what a block does; a tap on one gets words the first time only', async () => {
  const at = await arrived(11, { levels });
  assert.equal(at.said(), 'That block stops you.');
  assert.equal(block.refused('block', LEVEL)?.key, 'stays');
  assert.equal(block.refused('block', LEVEL), null);
  assert.equal(block.refused('row', LEVEL), null);
});

test('a swap after which somebody stands against a block is remarked on', () => {
  const session = createSession(LEVEL);
  const said = LEVEL.plan.map((move) => block.turned(session.play(move), LEVEL)?.key ?? null);
  assert.ok(said.includes('knock'), said.join(' '));
});

test('his lines about blocks are short and there in both languages', () => {
  registerMessages('block-lines', block.messages);
  for (const locale of ['nl', 'en']) {
    setLocale(locale);
    for (const key of Object.keys(block.messages.en)) {
      const text = t(`block-lines.${key}`);
      assert.ok(text.split(/\s+/).length <= 6, `${locale} ${key}: ${text}`);
    }
  }
  setLocale('en');
});

test('a tap on a block reaches the board and gets his words', async () => {
  const level = { ...LEVEL };
  const at = await arrived(11, { levels: [...LEVELS, level] });
  const spot = level.floor.join('').indexOf('#');
  at.tap({ spot });
  assert.deepEqual(at.of('board.refuse').map(([what]) => [what.a, what.why]), [[spot, 'block']]);
  assert.equal(at.said(), 'That ice block stays put.');
});
