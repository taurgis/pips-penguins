/**
 * Random boards with any of the ten ideas, the same for the same seed, and a walk through every
 * position that a level can reach. Used by the tests of src/core/.
 */

import { read } from '../../src/core/board.js';
import { findRows } from '../../src/core/rows.js';
import { act, keyOf, moves, start } from '../../src/core/rules.js';

export const IDEAS = ['pip', 'snow', 'block', 'frozen', 'four', 'elephant', 'hole', 'rainbow', 'basket', 'floes'];

/** Nothing added, each idea alone, and every pair of them. */
export const MIXES = [[], ...IDEAS.map((a) => [a]), ...IDEAS.flatMap((a, i) => IDEAS.slice(i + 1).map((b) => [a, b]))];

/** A small repeatable generator (mulberry32). */
export function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SIZES = [[4, 3], [4, 4], [5, 4], [3, 5], [4, 5], [5, 5]];

function draw(rnd, ideas, seed) {
  const has = (name) => ideas.includes(name);
  const int = (n) => Math.floor(rnd() * n);
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = int(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const [width, height] = has('floes') ? [6, 3 + int(2)] : SIZES[int(SIZES.length)];
  const size = width * height;
  const floor = Array.from({ length: size }, () => '.');
  const who = Array.from({ length: size }, () => '.');
  if (rnd() < 0.2) floor[[0, width - 1, size - width, size - 1][int(4)]] = 'x';
  const spots = shuffle(Array.from({ length: size }, (_, i) => i).filter((i) => floor[i] === '.'));
  const take = () => spots.pop();
  if (has('block')) for (let n = 1 + int(2); n > 0; n -= 1) floor[take()] = '#';
  if (has('hole')) floor[take()] = 'o';
  const snow = has('snow') ? Array.from({ length: 1 + int(3) }, take) : [];
  if (has('elephant')) who[take()] = 'E';
  if (has('basket')) who[take()] = 'F';
  for (const i of snow) floor[i] = '~';
  // somebody can lie on snow from the start
  if (snow.length && rnd() < 0.5) spots.unshift(snow[0]);
  const hats = 'rybg'.slice(0, 2 + int(3));
  let count = Math.min(spots.length, 19, Math.round(size * (0.4 + rnd() * 0.35)));
  // Every other board has each hat three times or six, so that it can often be won. With a hole, one
  // more. Without that, hardly one in a hundred can.
  const fair = rnd() < 0.5;
  const threes = [];
  if (fair) {
    while (threes.length + 3 <= count) threes.push(...Array(3).fill(hats[int(hats.length)]));
    if (has('hole') && threes.length < count) threes.push(hats[int(hats.length)]);
    count = threes.length;
  }
  const penguins = shuffle(spots).slice(0, count);
  penguins.forEach((i, n) => { who[i] = fair ? threes[n] : hats[int(hats.length)]; });
  if (has('rainbow')) for (let n = 1 + int(2); n > 0; n -= 1) who[penguins[int(count)]] = '*';
  if (has('frozen')) {
    for (let n = 1 + int(3); n > 0; n -= 1) {
      const i = penguins[int(count)];
      if (who[i] !== '*') who[i] = who[i].toUpperCase();
    }
  }
  const lines = (list) => Array.from({ length: height }, (_, y) => list.slice(y * width, (y + 1) * width).join(''));
  return /** @type {import('../../src/contracts.js').Level} */ ({
    id: seed, place: 'floe', rows: lines(who), floor: lines(floor), plan: [], role: 'think', dots: 2,
    ...(has('pip') ? { pip: rnd() < 0.5 ? 'left' : 'right' } : {}),
    ...(has('four') ? { four: true } : {}),
    ...(has('floes') ? { floes: 2 } : {}),
    ...(has('basket') ? { goal: rnd() < 0.5 ? 'left' : 'right' } : {}),
  });
}

/** A board that stands still and has something to do. */
export function randomLevel(seed, ideas = MIXES[seed % MIXES.length]) {
  const rnd = random(seed * 7919 + 17);
  for (;;) {
    const level = draw(rnd, ideas, seed);
    const { floe, codes } = read(level);
    if (!findRows(floe, codes).length && moves(level, start(level)).length) return level;
  }
}

/** Every position that can be reached, each once, with its swaps and what they do. */
export function positions(level) {
  const first = start(level);
  const queue = [first];
  const seen = new Set([keyOf(level, first)]);
  const all = [];
  for (let q = 0; q < queue.length; q += 1) {
    const state = queue[q];
    const turns = moves(level, state).map((move) => act(level, state, move));
    all.push({ state, turns });
    for (const turn of turns) {
      const key = keyOf(level, turn.state);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push(turn.state);
    }
  }
  return all;
}
