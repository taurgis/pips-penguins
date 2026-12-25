/** The ten levels played along their plans with Pip beside them, and every line he can say. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerMessages, setLocale, t } from '../../../src/i18n/index.js';
import { LEVELS } from '../../../src/levels/part-01.js';
import messages from '../../../src/ui/play/coach-messages.js';
import { createWords } from '../../../src/ui/play/coach-words.js';
import { EXAMPLES } from '../../../docs/reference/rules/levels.mjs';
import { arrived } from './coach-harness.js';

test('a child that follows the ten plans hears a line at the start and one on the card, and is never helped', async () => {
  const save = {};
  for (const level of LEVELS) {
    const at = await arrived(level.id, { known: save });
    const say = t(`coach.${level.lesson.say}`);
    assert.equal(at.said(), say, `level ${level.id}`);
    for (const move of level.plan) await at.swap(move.a, move.b);
    assert.equal(at.game.running, false, `level ${level.id} is solved`);
    const card = at.browser.byClass('play-card') ?? at.browser.byClass('card');
    assert.ok(card);
    const words = [...at.browser.document.body.walk()].map((node) => node.textContent);
    assert.ok(words.includes(t(`coach.${level.lesson.win}`)), `level ${level.id}: ${words.join('|')}`);
    assert.deepEqual(at.helps(), [], `level ${level.id}`);
    Object.assign(save, at.save);
  }
  assert.deepEqual(save, { row: 1, tip: 2, order: 5, middle: 1, party: 1 });
});

test('every line is short, and none speaks of a mistake', () => {
  registerMessages('lines', messages);
  const keys = (value, prefix = '') => Object.entries(value).flatMap(([key, child]) => (
    typeof child === 'object' ? keys(child, `${prefix}${key}.`) : [`${prefix}${key}`]));
  for (const locale of Object.keys(messages)) {
    setLocale(locale);
    for (const key of keys(messages.en)) {
      const text = t(`lines.${key}`);
      assert.ok(text.split(/\s+/).length <= 12, `${locale} ${key}: ${text}`);
      assert.doesNotMatch(text.toLowerCase(), /fout|wrong|bijna|almost/, `${locale} ${key}`);
    }
  }
});

test('an idea adds its own words, and they come before the common ones', () => {
  const idea = {
    name: 'pip',
    uses: (level) => Boolean(level.pip),
    messages: { en: { say: 'I hold this side down!', win: 'Better together!', held: 'I hold it.', walk: 'Tap me and I’ll walk.' } },
    say: () => ({ key: 'say' }),
    win: () => ({ key: 'win' }),
    turned: () => ({ key: 'held' }),
    help: (help) => ('walk' in help ? { key: 'walk' } : null),
  };
  const words = createWords([idea]);
  const level = { ...EXAMPLES.find((one) => one.pip), lesson: { idea: 'pip' } };
  const turn = /** @type {any} */ ({ links: [{ rows: [[0, 1, 2]], tips: [null], held: ['pip'], slides: [] }] });
  setLocale('en');
  assert.equal(words.ideaOf(level), 'pip');
  assert.equal(t(words.lesson(level, 'say').key), 'I hold this side down!');
  assert.equal(t(words.lesson(level, 'win').key), 'Better together!');
  assert.equal(t(words.remark(level, turn, () => true).key), 'I hold it.');
  assert.equal(words.remark(level, turn, () => false), null);
  assert.equal(t(words.help(level, { walk: 'left', step: 1 }).key), 'Tap me and I’ll walk.');
  assert.equal(t(words.help(level, { step: 2, spot: 3 }).key), 'This penguin has to move.');
  assert.equal(words.stuck(level, null).key, 'coach.stuck');
});

test('two rows or more at once are counted out', () => {
  const words = createWords([]);
  const turn = (count) => /** @type {any} */ ({ links: [{ rows: Array.from({ length: count }, () => [0]), tips: [null], held: [null], slides: [] }] });
  const key = (count) => words.remark(LEVELS[4], turn(count), () => true)?.key;
  assert.equal(key(1), undefined);
  assert.deepEqual([2, 3, 4, 7].map(key), ['rows2', 'rows3', 'rows4', 'rowsMore'].map((one) => `coach.while.${one}`));
});
