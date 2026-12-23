/** Pip's island as a screen (docs/design.md sections 8 and 9): only what was earned, and no count of it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { setLocale } from '../../../src/i18n/index.js';
import { colonyOf, createColonyScreen } from '../../../src/ui/home/colony.js';
import { levels, open, upTo } from './harness.js';

test('the island holds the guests of the finished parts and the treasures, and nothing else', () => {
  assert.deepEqual(colonyOf({ levels: levels(200), solved: upTo(9), feats: [] }), { guests: [], treasures: [] });
  assert.deepEqual(colonyOf({ levels: levels(200), solved: upTo(21), feats: ['chain'] }), { guests: ['gentoo', 'rockhopper'], treasures: ['chain'] });
});

test('there is no count or empty place, and a tap says who it is and what it was for', () => {
  const at = open({ solved: upTo(10), feats: ['chain'] }, { colony: createColonyScreen });
  setLocale('en');
  at.home.open('start');
  at.tap('colony');
  const words = () => at.words().join('|');
  assert.deepEqual(at.keys().filter((key) => key.startsWith('colony-')), ['colony-gentoo', 'colony-treasure:chain']);
  // Nothing says how many there are, or could be.
  assert.doesNotMatch(words(), /\d+\s*(\/|of)\s*\d+/);
  at.tap('colony-gentoo');
  assert.match(words(), /The gentoo penguin: for levels 1 to 10\./);
  at.tap('colony-treasure:chain');
  assert.match(words(), /An ice slide: One swap, three rows!/);
});
