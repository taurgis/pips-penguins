/**
 * Every live level, solved by swiping. It takes a while, so it is not part of
 * `npm run e2e`; start it by hand after `npm run build`:
 *
 *   node --import pips-engine/testing/register.mjs --test tests/e2e/every-level.hand.mjs
 *
 * PIP_FROM and PIP_TO choose the levels, PIP_SIDE=1 takes a screen on its side.
 */
import test from 'node:test';
import { LEVELS } from '../../src/levels/index.js';
import { LEVELS_PER_PART, partOf } from '../../src/shared/campaign.js';
import { LANDSCAPE, PORTRAIT, serveGame } from './game.mjs';
import { playThrough } from './play.mjs';

const game = serveGame();
const from = Number(process.env.PIP_FROM) || 1;
const to = Math.min(Number(process.env.PIP_TO) || LEVELS.length, LEVELS.length);
const side = process.env.PIP_SIDE === '1';

// A part at a time: one that fails does not hide the parts after it.
for (let first = from; first <= to; first = partOf(first) * LEVELS_PER_PART + 1) {
  const last = Math.min(partOf(first) * LEVELS_PER_PART, to);
  const levels = LEVELS.filter((level) => level.id >= first && level.id <= last);
  test(`levels ${first} to ${last}`, { timeout: 1_200_000 }, () => playThrough(game, {
    name: side ? 'side' : 'upright', viewport: side ? LANDSCAPE : PORTRAIT, levels,
  }));
}
