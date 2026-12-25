/**
 * @file The rules of docs/design.md sections 3 and 4: which swaps count, and everything that one swap
 * does. `chain` works on codes and is what the game (`act`), the finger that holds (`peek`) and the
 * solver all share, so they can never disagree.
 */

import { BASKET, ELEPHANT, FROZEN, NOBODY, codesOf, isFrozen, keyOf, read, readLevel } from './board.js';
import { findRows } from './rows.js';
import { weigh } from './tip.js';
import { slideCodes } from './slide.js';

export { keyOf };

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Spot} Spot */
/** @typedef {import('../contracts.js').Side} Side */
/** @typedef {import('../contracts.js').Move} Move */
/** @typedef {import('../contracts.js').Turn} Turn */
/** @typedef {import('../contracts.js').Link} Link */
/** @typedef {import('../contracts.js').Peek} Peek */
/** @typedef {import('../contracts.js').Why} Why */
/** @typedef {import('./board.js').Floe} Floe */

/** @type {readonly Side[]} */
export const SIDES = Object.freeze(['left', 'right']);

/** @param {Level} level @returns {State} */
export function start(level) {
  const { crew, codes } = read(level);
  /** @type {(number|null)[]} */
  const spots = codes.map(() => null);
  crew.forEach((figure, id) => { spots[figure.at] = id; });
  return { spots, ice: crew.flatMap((figure, id) => (isFrozen(codes[figure.at]) ? [id] : [])), pip: level.pip ?? null };
}

/** Everybody is in the sea, and the basket, if there is one, is where it has to be. */
export function isWonCodes(/** @type {Floe} */ floe, /** @type {readonly number[]} */ codes) {
  if (codes.some((code) => code > NOBODY && code < ELEPHANT)) return false;
  if (!floe.goal) return true;
  const at = codes.indexOf(BASKET);
  const side = at < 0 ? 0 : Math.sign((at % floe.width) - (floe.width - 1) / 2);
  return side === (floe.goal === 'left' ? -1 : 1);
}

/** @param {Level} level @param {State} state */
export const isWon = (level, state) => isWonCodes(readLevel(level), codesOf(level, state));

/** Why nobody can take this spot by hand, or null. @returns {Why|null} */
function fixed(/** @type {Floe} */ floe, /** @type {readonly number[]} */ codes, /** @type {Spot} */ spot) {
  if (spot < 0 || spot >= floe.size) return 'edge';
  if (floe.floor[spot] === 'x') return 'edge';
  if (floe.floor[spot] === '#') return 'block';
  if (floe.floor[spot] === 'o') return 'hole';
  const code = codes[spot];
  if (isFrozen(code)) return 'frozen';
  if (code === ELEPHANT) return 'elephant';
  if (code === BASKET) return 'basket';
  return null;
}

/** @param {Level} level @param {State} state @param {Spot} spot */
export const whyNot = (level, state, spot) => fixed(readLevel(level), codesOf(level, state), spot);

function exchanged(/** @type {readonly number[]} */ codes, /** @type {Spot} */ a, /** @type {Spot} */ b) {
  const next = codes.slice();
  next[a] = codes[b];
  next[b] = codes[a];
  return next;
}

function adjacent(/** @type {Floe} */ floe, /** @type {Spot} */ a, /** @type {Spot} */ b) {
  const [low, high] = a < b ? [a, b] : [b, a];
  return high - low === floe.width || (high - low === 1 && high % floe.width !== 0);
}

/**
 * Why two spots cannot change places, or null when they can: they are neighbours, both hold a penguin
 * that can move or one is empty, and one of the two ends up in a row.
 * @returns {Why|null}
 */
export function refusal(/** @type {Floe} */ floe, /** @type {readonly number[]} */ codes, /** @type {Spot} */ a, /** @type {Spot} */ b) {
  const why = fixed(floe, codes, a) ?? fixed(floe, codes, b);
  if (why) return why;
  if (codes[a] === codes[b]) return codes[a] ? 'same' : 'row';
  if (!adjacent(floe, a, b)) return 'row';
  const rows = findRows(floe, exchanged(codes, a, b));
  return rows.some((row) => row.includes(a) || row.includes(b)) ? null : 'row';
}

/**
 * One step of a chain on codes: the rows dive, who is frozen beside them melts, each floe leans and
 * everybody slides.
 */
function link(/** @type {Floe} */ floe, /** @type {readonly number[]} */ codes, /** @type {Spot[][]} */ rows, /** @type {Side|null} */ pip) {
  const { width, size } = floe;
  const out = [...new Set(rows.flat())];
  const left = codes.slice();
  /** @type {Spot[]} */
  const thaw = [];
  for (const spot of out) left[spot] = NOBODY;
  for (const spot of out) {
    const beside = [spot % width ? spot - 1 : -1, spot % width < width - 1 ? spot + 1 : -1, spot - width, spot + width];
    for (const at of beside) {
      if (at >= 0 && at < size && isFrozen(left[at])) {
        left[at] -= FROZEN;
        thaw.push(at);
      }
    }
  }
  const { tips, held, pulled } = weigh(floe, left, out, pip);
  const slid = slideCodes(floe, left, tips);
  return { rows, out, thaw, tips, held, pulled, went: slid.went, codes: slid.codes };
}

/** Everything that follows from a floe with a row on it. Without a row the list is empty. */
function chain(/** @type {Floe} */ floe, /** @type {readonly number[]} */ codes, /** @type {Side|null} */ pip) {
  const links = [];
  let at = codes;
  // each link takes at least three penguins off the floe, so this ends
  for (let rows = findRows(floe, at); rows.length; rows = findRows(floe, at)) {
    const next = link(floe, at, rows, pip);
    links.push(next);
    at = next.codes;
  }
  return { links, codes: at };
}

/** The codes after a swap that is allowed, with the chain that follows. */
export const afterSwap = (/** @type {Floe} */ floe, /** @type {readonly number[]} */ codes, /** @type {Spot} */ a, /** @type {Spot} */ b, /** @type {Side|null} */ pip) =>
  chain(floe, exchanged(codes, a, b), pip);

/** What a swap would do, up to the first step of its chain. It changes nothing.
 *  @param {Level} level @param {State} state @param {Spot} a @param {Spot} b @returns {Peek} */
export function peek(level, state, a, b) {
  const floe = readLevel(level);
  const codes = codesOf(level, state);
  const why = refusal(floe, codes, a, b);
  if (why) return { ok: false, why };
  const swapped = exchanged(codes, a, b);
  const { out, tips, held } = link(floe, swapped, findRows(floe, swapped), state.pip);
  return { ok: true, out, tips, held };
}

/** Every swap that counts; where Pip can walk, each of them with him on the left and on the right.
 *  @param {Level} level @param {State} state @returns {Move[]} */
export function moves(level, state) {
  const floe = readLevel(level);
  const codes = codesOf(level, state);
  /** @type {Move[]} */
  const found = [];
  for (const [a, b] of floe.pairs) {
    if (refusal(floe, codes, a, b)) continue;
    if (!floe.pip) found.push({ a, b });
    else for (const pip of SIDES) found.push({ a, b, pip });
  }
  return found;
}

/** The order in which the divers of a row jump: the one nearest the edge that they leave from first. */
function diveOrder(/** @type {Floe} */ floe, /** @type {Spot[]} */ out, /** @type {Link['tips']} */ tips) {
  const { width, height, floes } = floe;
  const floeOf = (/** @type {Spot} */ spot) => floes.findIndex(({ from, to }) => spot % width >= from && spot % width < to);
  const far = (/** @type {Spot} */ spot) => {
    const { from, to } = floes[floeOf(spot)];
    const x = spot % width;
    const y = Math.floor(spot / width);
    const tip = tips[floeOf(spot)];
    if (tip === 'right') return x - from;
    if (tip === 'left') return to - 1 - x;
    if (tip === 'front') return y;
    if (tip === 'back') return height - 1 - y;
    return Math.min(x - from, to - 1 - x);
  };
  return out.slice().sort((a, b) => far(a) - far(b) || a - b).map((spot) => ({ spot, floe: floeOf(spot) }));
}

/**
 * Everything that a swap does. The move has to be one that `refusal` allows. `move.pip` puts Pip on
 * that side first; without it he stays where he is.
 * @param {Level} level @param {State} state @param {Move} move @returns {Turn}
 */
export function act(level, state, move) {
  const floe = readLevel(level);
  const a = Math.min(move.a, move.b);
  const b = Math.max(move.a, move.b);
  const pip = floe.pip ? move.pip ?? state.pip : null;
  const spots = state.spots.slice();
  [spots[a], spots[b]] = [spots[b], spots[a]];
  let ice = state.ice;
  const done = afterSwap(floe, codesOf(level, state), a, b, pip);
  /** @type {Link[]} */
  const links = done.links.map((step) => {
    const out = diveOrder(floe, step.out, step.tips).map(({ spot, floe: p }) => {
      const id = /** @type {number} */ (spots[spot]);
      spots[spot] = null;
      return { id, spot, floe: p };
    });
    const thaw = step.thaw.map((spot) => /** @type {number} */ (spots[spot]));
    if (thaw.length) ice = ice.filter((id) => !thaw.includes(id));
    const slides = step.went.map(({ from, to, gone, floe: p }) => {
      const id = /** @type {number} */ (spots[from]);
      spots[from] = null;
      if (!gone) spots[to] = id;
      return { id, from, to, gone, floe: p };
    });
    return {
      rows: step.rows, out, thaw, tips: step.tips, held: step.held, pulled: step.pulled, slides,
      state: { spots: spots.slice(), ice, pip },
    };
  });
  return {
    move: move.pip ? { a, b, pip: move.pip } : { a, b },
    before: state,
    state: { spots, ice, pip },
    links,
    won: isWonCodes(floe, done.codes),
  };
}

/** Whether `move` can be played here. @param {Level} level @param {State} state @param {Move} move */
export function allowed(level, state, move) {
  const floe = readLevel(level);
  return !refusal(floe, codesOf(level, state), Math.min(move.a, move.b), Math.max(move.a, move.b));
}
