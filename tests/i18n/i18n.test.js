import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCALE_IDS, detectLocale, localeDir, onLocale, registerMessages, setLocale, t,
} from '../../src/i18n/index.js';
import { numberWords } from '../../src/i18n/number-words.js';

registerMessages('demo', {
  nl: { only: 'alleen nl', hello: 'Hallo {name}' },
  en: { hello: 'Hello {name}', lamps: { one: '{count} lamp', other: '{count} lamps' } },
  ar: { lamps: { zero: 'z', one: 'o', two: 't', few: 'f', many: 'm', other: 'x' } },
});

test('all 16 languages of Pocket Forts are known, Arabic from right to left', () => {
  assert.equal(LOCALE_IDS.length, 16);
  assert.equal(localeDir('ar'), 'rtl');
  assert.equal(localeDir('nl'), 'ltr');
});

test('the device language is detected, English when none matches', () => {
  assert.equal(detectLocale({ languages: ['fr-BE', 'nl'] }), 'fr');
  assert.equal(detectLocale({ languages: ['zh-TW'] }), 'zh-Hans');
  assert.equal(detectLocale({ languages: ['sv', 'pt-PT'] }), 'pt');
  assert.equal(detectLocale({ languages: ['sv'] }), 'en');
});

test('a missing text falls back to English, then Dutch, then the key', () => {
  setLocale('de');
  assert.equal(t('demo.hello', { name: 'Pip' }), 'Hello Pip');
  assert.equal(t('demo.only'), 'alleen nl');
  assert.equal(t('demo.nothing'), 'demo.nothing');
});

test('plurals follow the language the text comes from', () => {
  setLocale('en');
  assert.equal(t('demo.lamps', { count: 1 }), '1 lamp');
  assert.equal(t('demo.lamps', { count: 3 }), '3 lamps');
  setLocale('ar');
  assert.equal(t('demo.lamps', { count: 2 }), 't');
  assert.equal(t('demo.lamps', { count: 3 }), 'f');
  setLocale('de'); // no German text: the English forms with English rules
  assert.equal(t('demo.lamps', { count: 1 }), '1 lamp');
});

test('listeners hear a change of language until they leave', () => {
  const heard = [];
  const leave = onLocale((id) => heard.push(id));
  setLocale('nl');
  leave();
  setLocale('en');
  assert.deepEqual(heard, ['nl']);
});

test('numbers can be written in words in every language', () => {
  for (const locale of LOCALE_IDS) assert.ok(numberWords(42, locale), locale);
});
