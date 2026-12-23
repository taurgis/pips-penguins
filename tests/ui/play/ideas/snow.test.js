/** What Pip says about fresh snow, in the real game screen. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { createSession } from '../../../../src/core/session.js';
import { registerMessages, setLocale, t } from '../../../../src/i18n/index.js';
import { LEVELS } from '../../../../src/levels/part-01.js';
import { snow } from '../../../../src/ui/play/ideas/snow.js';
import { arrived } from '../coach-harness.js';

const SLIDE = { id: 11, place: 'slide', rows: ['...y', '...r', '.rr.'], floor: ['.~..', '....', '....'], plan: [{ a: 7, b: 11 }], role: 'show', dots: 1, lesson: { idea: 'snow' } };
const LEVEL = { ...EXAMPLES.find((level) => level.id === 21), id: 11 };
const levels = [...LEVELS, LEVEL];

test('at the start he names the snow, and on the card what it was like', async () => {
  const at = await arrived(11, { levels });
  assert.equal(at.said(), 'Fresh snow! That’s where you stop.');
  for (const move of LEVEL.plan) await at.swap(move.a, move.b);
  const words = [...at.browser.document.body.walk()].map((node) => node.textContent);
  assert.ok(words.includes('Nice and soft, that snow.'), words.join('|'));
});

test('a swap after which somebody sits in the snow is remarked on, another is not', () => {
  const session = createSession(SLIDE);
  assert.equal(snow.turned(session.play(SLIDE.plan[0]), SLIDE)?.key, 'stays');
  const other = createSession(LEVEL);
  assert.equal(snow.turned(other.play(LEVEL.plan[0]), LEVEL), null);
});

test('his lines about snow are short and there in both languages', () => {
  registerMessages('snow-lines', snow.messages);
  for (const locale of ['nl', 'en']) {
    setLocale(locale);
    for (const key of Object.keys(snow.messages.en)) {
      const text = t(`snow-lines.${key}`);
      assert.ok(text.split(/\s+/).length <= 6 || key === 'say', `${locale} ${key}: ${text}`);
      assert.deepEqual(Object.keys(snow.messages.nl), Object.keys(snow.messages.en));
    }
  }
  setLocale('en');
});
