/**
 * The boards of the gap test beside the levels themselves: the twenty of the reference, and fifty of
 * every size of floe, the drafts of the level research first and boards drawn by chance for the rest.
 */

import { readFileSync } from 'node:fs';
import { findRows } from '../../src/core/rows.js';
import { read } from '../../src/core/board.js';
import { moves, start } from '../../src/core/rules.js';
import { EXAMPLES, LEVELS } from '../../docs/reference/rules/levels.mjs';
import { planFor, play } from '../levels/play.js';
import { random } from './ways.mjs';

export const REFERENCE = [...LEVELS, ...EXAMPLES];

/** Every size a floe can have (docs/level-plan.md, rule 10), with `true` for two floes. */
export const SIZES = [
  [4, 3], [4, 4], [5, 3], [5, 4], [5, 5], [3, 5], [4, 5], [6, 3], [6, 4], [6, 5],
  [6, 3, true], [6, 4, true], [6, 5, true],
];
export const sizeName = ([width, height, two]) => `${width}x${height}${two ? ' two floes' : ''}`;
const sizeOfLevel = (level) => sizeName([level.rows[0].length, level.rows.length, !!level.floes]);

const drafts = () => ['levels200', 'plain200'].flatMap((name, set) => {
  const list = JSON.parse(readFileSync(new URL(`../../docs/reference/level-variety/data/${name}.json`, import.meta.url), 'utf8'));
  return Object.values(list).map((level, i) => ({ ...level, id: 1000 * (set + 1) + i, plan: level.plan ?? [] }));
});

/** A board drawn by chance: full, with up to nineteen penguins and now and then an idea. */
export function draw([width, height, two], seed) {
  const rnd = random(seed);
  const int = (n) => Math.floor(rnd() * n);
  const size = width * height;
  const free = Array.from({ length: size }, (_, i) => i);
  for (let i = size - 1; i > 0; i -= 1) {
    const j = int(i + 1);
    [free[i], free[j]] = [free[j], free[i]];
  }
  const floor = Array.from({ length: size }, () => '.');
  const who = Array.from({ length: size }, () => '.');
  const idea = () => rnd() < 0.2;
  if (idea()) floor[free.pop()] = '#';
  if (idea()) floor[free.pop()] = 'o';
  if (idea()) floor[free.pop()] = '~';
  const level = { id: seed, place: 'floe', rows: [], plan: [], role: 'think', dots: 2 };
  if (idea()) who[free.pop()] = 'E';
  if (idea()) {
    who[free.pop()] = 'F';
    level.goal = rnd() < 0.5 ? 'left' : 'right';
  }
  if (idea()) level.pip = rnd() < 0.5 ? 'left' : 'right';
  if (idea()) level.four = true;
  if (two) level.floes = 2;
  const hats = 'rybg'.slice(0, 2 + int(3));
  let left = Math.min(19, free.length - 1, Math.round(size * (0.55 + rnd() * 0.25)));
  while (left > 0) {
    const hat = hats[int(hats.length)];
    const frozen = idea() && rnd() < 0.4;
    for (let n = 0; n < 3 && left > 0; n += 1, left -= 1) {
      who[free.pop()] = frozen && n === 0 ? hat.toUpperCase() : hat === 'r' && rnd() < 0.05 ? '*' : hat;
    }
  }
  const lines = (list) => Array.from({ length: height }, (_, y) => list.slice(y * width, (y + 1) * width).join(''));
  level.rows = lines(who);
  if (floor.some((c) => c !== '.')) level.floor = lines(floor);
  return level;
}

/** Whether a board stands still and has something to swap. */
function playable(level) {
  const { floe, codes } = read(level);
  return !findRows(floe, codes).length && moves(level, start(level)).length > 0;
}

/**
 * A draft of the research with a way that wins under today's rule, as far as there is one: the plans
 * there were made for the rule of the first version.
 */
const todays = (level) => (play(level, level.plan).won ? level : { ...level, plan: planFor(level) ?? [] });

/** Fifty of every size. */
export function sized(count = 50) {
  const all = drafts();
  return SIZES.flatMap((size, index) => {
    const found = all.filter((level) => sizeOfLevel(level) === sizeName(size)).slice(0, count).map(todays);
    for (let seed = 100_000 * (index + 1); found.length < count; seed += 1) {
      const level = draw(size, seed);
      if (playable(level)) found.push(level);
    }
    return found;
  });
}

/** A floe of this size with as many swimmers as it can have, everybody in the sea. */
export function crowd([width, height, two], id) {
  const hats = 'rybg';
  const count = Math.min(19, width * height);
  const who = Array.from({ length: width * height }, (_, i) => (i < count ? hats[i % 4] : '.'));
  const rows = Array.from({ length: height }, (_, y) => who.slice(y * width, (y + 1) * width).join(''));
  return { id, place: 'floe', rows, plan: [], role: 'feast', dots: 1, ...(two ? { floes: 2 } : {}) };
}
