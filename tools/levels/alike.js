/**
 * @file Rules 8 and 9: not too alike. The ten features of docs/research/level-variety.md section 3
 * and the start picture itself, mirrored and with other hats too.
 */
import { readLevel } from '../../src/core/board.js';
import { partOf } from '../../src/shared/campaign.js';
import { floorOf, isFrozenLetter, whoOf } from './letters.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {{ id: number, card: string[], size: string, hats: number, width: number,
 *             who: string[], floor: string[] }} Seen */

export const ALIKE = Object.freeze({ features: 7, picture: 0.8 });

const FLIP = { '<': '>', '>': '<', '^': 'v', v: '^', '=': '=' };
/** A lean and its mirror image are one and the same. */
function lean(/** @type {string[]} */ tips) {
  const a = tips.slice(0, 3).join(' ');
  const b = [...a].map((c) => FLIP[/** @type {keyof typeof FLIP} */ (c)] ?? c).join('');
  return a < b ? a : b;
}

/** @param {Level} level @param {import('./facts.js').Facts} facts @returns {Seen} */
export function seenOf(level, facts) {
  const { width, height } = readLevel(level);
  const floor = floorOf(level);
  const count = (/** @type {string} */ kind) => floor.filter((letter) => letter === kind).length;
  const good = facts.good.size;
  return {
    id: level.id,
    size: `${width}x${height}`,
    hats: facts.hats,
    width,
    who: whoOf(level),
    floor,
    card: [
      facts.ideas.slice().sort().join('+') || 'none',
      `${width}x${height}`,
      `${count('x')}/${count('#')}/${count('o')}/${count('~')}`,
      `${facts.hats}`,
      `${facts.penguins}`,
      `${facts.swaps}`,
      `${Math.min(3, facts.chain)}`,
      lean(facts.tips),
      good === facts.firsts ? 'all' : good === 1 ? (facts.firsts === 2 ? 'one of two' : 'one of many') : 'some',
      facts.rows,
    ],
  };
}

export const sharedFeatures = (/** @type {Seen} */ a, /** @type {Seen} */ b) => a.card.filter((v, i) => v === b.card[i]).length;

/** What stands on a spot besides which hat. */
const sort = (/** @type {string} */ who, /** @type {string} */ floor) =>
  `${floor}${who === '.' ? '.' : who === 'E' || who === 'F' ? who : isFrozenLetter(who) ? 'ice' : 'p'}`;

/** The share of spots that look the same, over all mirrors and with the hats renamed. */
export function sameShare(/** @type {Seen} */ a, /** @type {Seen} */ b) {
  if (a.size !== b.size) return 0;
  const { width } = a;
  const size = a.who.length;
  const height = size / width;
  let best = 0;
  for (const [mx, my] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    let same = 0;
    /** @type {Map<string, Map<string, number>>} hat of a to hat of b, how often */
    const pairs = new Map();
    for (let i = 0; i < size; i += 1) {
      const row = Math.floor(i / width);
      const j = (my ? height - 1 - row : row) * width + (mx ? width - 1 - (i % width) : i % width);
      const p = a.who[i];
      const q = b.who[j];
      if (sort(p, a.floor[i]) !== sort(q, b.floor[j])) continue;
      if (p === '.' || p === 'E' || p === 'F') same += 1;
      else {
        const row2 = pairs.get(p.toLowerCase()) ?? new Map();
        row2.set(q.toLowerCase(), (row2.get(q.toLowerCase()) ?? 0) + 1);
        pairs.set(p.toLowerCase(), row2);
      }
    }
    const used = new Set();
    for (const row of [...pairs.values()].sort((x, y) => Math.max(...y.values()) - Math.max(...x.values()))) {
      const found = [...row].filter(([hat]) => !used.has(hat)).sort((x, y) => y[1] - x[1])[0];
      if (!found) continue;
      used.add(found[0]);
      same += found[1];
    }
    best = Math.max(best, same / size);
  }
  return best;
}

/**
 * The faults of rules 8 and 9 between two levels, for the later one. The levels of part 1 were
 * approved as they are, and may be alike among themselves.
 * @param {Seen} later @param {Seen} earlier
 */
export function pairFaults(later, earlier) {
  /** @type {{ rule: 'alike'|'neighbour', text: string, miss: number }[]} */
  const faults = [];
  if (partOf(later.id) === 1 && partOf(earlier.id) === 1) return faults;
  const shared = sharedFeatures(later, earlier);
  const share = sameShare(later, earlier);
  if (shared > ALIKE.features) faults.push({ rule: 'alike', text: `shares ${shared} of 10 features with level ${earlier.id}`, miss: 1 });
  else if (share >= ALIKE.picture - 1e-9) {
    faults.push({ rule: 'alike', text: `is ${Math.round(share * 100)}% the same picture as level ${earlier.id}`, miss: 1 });
  }
  if (Math.abs(later.id - earlier.id) === 1 && later.size === earlier.size && later.hats === earlier.hats) {
    faults.push({ rule: 'neighbour', text: `has the size and the number of hats of level ${earlier.id} next to it`, miss: 1 });
  }
  return faults;
}
