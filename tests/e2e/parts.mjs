/**
 * From every part after the first: its show, its peak and its feast, each solved
 * by swiping, from the save of a child that got that far. The first of them is
 * also what a save from the version before goes on at. Every level is solved the
 * same way in every-level.hand.mjs.
 *
 * One file of tests per place: the workflow shares the files out over several
 * runners.
 */
import test from 'node:test';
import { LEVELS } from '../../src/levels/index.js';
import { LEVELS_PER_PART, partOf } from '../../src/shared/campaign.js';
import { PORTRAIT, serveGame } from './game.mjs';
import { playThrough } from './play.mjs';

/** @param {number} first @param {number} last the parts, both counted */
export function playParts(first, last) {
  const game = serveGame();
  const run = (name, levels) => playThrough(game, { name, viewport: PORTRAIT, levels });

  for (const level of LEVELS.filter((each) => partOf(each.id) >= first && partOf(each.id) <= last)) {
    if (!['show', 'peak', 'feast'].includes(level.role)) continue;
    test(`level ${level.id}, the ${level.role} of its part`, { timeout: 300_000 }, () => run(`${level.role}-${level.id}`, [level]));
  }

  // Where one place goes over into another: the last level there, then the first here.
  for (let part = first; part <= last; part++) {
    const at = (part - 1) * LEVELS_PER_PART;
    const pair = LEVELS.slice(at - 1, at + 1);
    if (pair.length < 2 || pair[0].place === pair[1].place) continue;
    test(`from the ${pair[0].place} to the ${pair[1].place}: level ${at}, then level ${at + 1}`, { timeout: 300_000 }, () => run(`to-the-${pair[1].place}`, pair));
  }
}
