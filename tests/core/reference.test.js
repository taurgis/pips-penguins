import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EXAMPLES, LEVELS } from '../../docs/reference/rules/levels.mjs';
import { act, allowed, isWon, start } from '../../src/core/rules.js';
import { MIXES, randomLevel } from './boards.mjs';
import { compare } from './compare.mjs';

const drafts = (name) => JSON.parse(readFileSync(new URL(`../../docs/reference/level-variety/data/${name}.json`, import.meta.url), 'utf8'));
const PLANNED = { levels: LEVELS, examples: EXAMPLES };
/** Boards that were drafted before the heavier side sank: their plans are old, their positions are not. */
const DRAFTS = [...drafts('levels200'), ...drafts('plain200')];

test('every plan of the reference wins, with swaps that count', () => {
  for (const [name, list] of Object.entries(PLANNED)) {
    for (const level of list) {
      let state = start(level);
      for (const move of level.plan) {
        assert.ok(allowed(level, state, move), `${name} ${level.id}: ${move.a}-${move.b}`);
        state = act(level, state, move).state;
      }
      assert.ok(isWon(level, state), `${name} ${level.id} is won`);
    }
  }
});

test('every position of the reference levels is played as the reference plays it', () => {
  for (const level of [...LEVELS, ...EXAMPLES]) compare(level);
});

test('5,000 random boards, with every idea and every pair, are played as the reference plays them', () => {
  let seen = 0;
  for (let seed = 0; seed < 5000; seed += 1) seen += compare(randomLevel(seed, MIXES[seed % MIXES.length]));
  assert.ok(seen > 20000, `${seen} positions`);
});

test('the drafted boards are played as the reference plays them', () => {
  for (const level of DRAFTS) compare(level);
});
