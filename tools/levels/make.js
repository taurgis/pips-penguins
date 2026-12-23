/**
 * @file A board that is being made: drawn by chance or from a drawing by hand, the hats dealt out
 * so that they can fit in rows of three, and changed one small step at a time.
 */
import { partOf, placeOf } from '../../src/shared/campaign.js';
import { planOf } from '../../src/shared/floe.js';
import { createLane } from '../../src/shared/lane.js';
import { ELEPHANT, BASKET, HAT_LETTERS, rowsFrom, SHUT, STAR, isFrozenLetter, isPenguinLetter } from './letters.js';
import { ideaNamed, TOOL_IDEAS } from './ideas/index.js';
import { fitFaults, MOST_PENGUINS } from './form.js';
import { fullOf } from './facts.js';
import { pick, rng, shuffled } from './rng.js';
import { JUST, rangeOf, roleOf } from './roles.js';

/** @typedef {import('./ideas/index.js').Board} Board */
/** @typedef {import('./ideas/index.js').Cell & { added?: boolean }} Cell */
/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {() => number} Rng */

/**
 * A floe drawn by hand: rows as in a level, where `?` is a penguin whose hat may be any.
 * @typedef {{ id: number, rows: string[], floor?: string[], four?: true, floes?: 2,
 *             pip?: 'left'|'right', goal?: 'left'|'right', ideas?: string[], outside?: string }} Drawing
 */

const cell = (floor = '.', who = '.') => /** @type {Cell} */ ({ floor, who, dealt: false, ice: false });
const PHASES = ['shape', 'flag', 'floor', 'thing'];
/** Puts the ideas of these phases on the board; false when one finds no room. */
const put = (board, ideas, R, phases) => phases.every((phase) => ideas
  .map(ideaNamed).filter((idea) => idea.phase === phase).every((idea) => idea.put(board, R)));

/** @returns {Level} without a plan */
export function levelOf(/** @type {Board} */ board, /** @type {number} */ id, /** @type {string=} */ outside) {
  const who = board.cells.map((one) => (one.ice ? one.who.toUpperCase() : one.who));
  const floor = board.cells.map((one) => one.floor);
  const role = roleOf(id);
  return {
    id, place: /** @type {any} */ (placeOf(id)), role, dots: rangeOf(role, partOf(id)).dots,
    rows: rowsFrom(who, board.width),
    ...(floor.some((letter) => letter !== '.') && { floor: rowsFrom(floor, board.width) }),
    ...(board.four && { four: true }), ...(board.floes && { floes: 2 }),
    ...(board.pip && { pip: board.pip }), ...(board.goal && { goal: board.goal }),
    ...(outside && { outside }),
    plan: [],
  };
}

/** How many hats, as the drafts of the research had it. */
const colours = (role, penguins, R) => (role === 'feast' ? pick([3, 4, 4], R) : penguins <= 6 ? 2 : pick([2, 3, 3, 3, 4], R));

/**
 * Hats for the dealt penguins, so that with the hats already there each fits in rows of three:
 * with a hole one is left over, and a rainbow hat that is wanted takes the place of one.
 * @returns {string[] | null} one letter for each dealt cell
 */
function hatsFor(board, { rainbow, role }, R) {
  const fixed = board.cells.filter((one) => !one.dealt && isPenguinLetter(one.who)).map((one) => one.who.toLowerCase());
  const dealt = board.cells.filter((one) => one.dealt).length;
  const spare = board.cells.some((one) => one.floor === 'o') ? 1 : 0;
  const total = fixed.length + dealt;
  if ((total - spare) % 3 || total < 3) return null;
  const has = Object.fromEntries(HAT_LETTERS.map((hat) => [hat, fixed.filter((letter) => letter === hat).length]));
  const own = HAT_LETTERS.filter((hat) => has[hat]);
  const most = Math.max(own.length, Math.min(4, Math.floor((total - spare) / 3)));
  const k = Math.min(most, Math.max(own.length, colours(role, total, R), 1));
  const chosen = [...own, ...shuffled(HAT_LETTERS.filter((hat) => !has[hat]), R)].slice(0, k);
  // a rainbow hat that is drawn counts for one penguin of some colour
  for (let i = fixed.filter((letter) => letter === STAR).length; i > 0; i -= 1) {
    const short = chosen.filter((hat) => has[hat] % 3);
    has[pick(short.length ? short : chosen, R)] += 1;
  }
  const letters = chosen.flatMap((hat) => Array((3 - (has[hat] % 3)) % 3).fill(hat));
  let rest = dealt - letters.length - spare;
  if (rest < 0 || rest % 3) return null;
  for (const hat of chosen) {
    if (!has[hat] && !letters.includes(hat) && rest) {
      letters.push(hat, hat, hat);
      rest -= 3;
    }
  }
  for (; rest > 0; rest -= 3) letters.push(...Array(3).fill(pick(chosen, R)));
  if (spare) letters.push(pick(chosen, R));
  const mixed = shuffled(letters, R);
  if (rainbow && !fixed.includes(STAR) && mixed.length) mixed[0] = STAR;
  return shuffled(mixed, R);
}

/** Deals the hats anew on the same spots; false when they cannot fit. */
function deal(board, ask, R) {
  const letters = hatsFor(board, { rainbow: ask.ideas.includes('rainbow'), role: ask.role }, R);
  if (!letters) return false;
  let next = 0;
  for (const one of board.cells) {
    if (!one.dealt) continue;
    one.who = letters[next];
    next += 1;
    if (one.who === STAR) one.ice = false;
  }
  return true;
}

/** The ideas that sit on penguins, once the hats are there. */
const onPenguins = (board, ask, R) => put(board, ask.ideas, R, ['penguin']);

/** A board from a drawing, with the ideas that it asks for and does not show. @returns {Board|null} */
function fromDrawing(/** @type {any} */ ask, /** @type {Rng} */ R) {
  const { drawing } = ask;
  const width = drawing.rows[0].length;
  const floor = drawing.floor?.join('') ?? '.'.repeat(width * drawing.rows.length);
  const cells = [...drawing.rows.join('')].map((who, i) => {
    const one = cell(floor[i] ?? '.', who === '?' ? '?' : who);
    one.dealt = who === '?';
    if (isFrozenLetter(who)) [one.who, one.ice] = [who.toLowerCase(), true];
    return one;
  });
  /** @type {Board} */
  const board = { width, cells, pip: drawing.pip, goal: drawing.goal, four: drawing.four, floes: drawing.floes };
  const bare = cells.map((one) => one.floor);
  if (!put(board, ask.ideas, R, PHASES)) return null;
  // what the tool put there may be moved later
  cells.forEach((one, i) => { one.added = one.floor !== bare[i]; });
  return deal(board, ask, R) && onPenguins(board, ask, R) ? board : null;
}

/** Columns by rows that the finder tries; some twice, to be tried more often. */
function sizeFor(ask, R) {
  if (ask.ideas.includes('floes')) return pick([[6, 4], [6, 4], [6, 3], [6, 5]], R);
  if (ask.role === 'show') return pick([[4, 3], [4, 4], [5, 3], [5, 4], [3, 5]], R);
  return pick([[4, 4], [5, 4], [5, 4], [4, 5], [5, 5], [5, 3], [3, 5], [6, 4], [6, 3]], R);
}

const BITES = [[0], [3], [0, 3], [1, 2], [0, 1], [2, 3], [0, 1, 2, 3]];

/** A board from nothing. @returns {Board|null} */
function fromNothing(/** @type {any} */ ask, /** @type {Rng} */ R) {
  const [width, height] = sizeFor(ask, R);
  const cells = Array.from({ length: width * height }, () => cell());
  if (!ask.ideas.includes('floes') && R() < 0.35) {
    const corners = [0, width - 1, cells.length - width, cells.length - 1];
    for (const i of pick(BITES, R)) cells[corners[i]].floor = 'x';
  }
  /** @type {Board} */
  const board = { width, cells };
  if (!put(board, ask.ideas, R, PHASES)) return null;
  const room = cells.filter((one) => !SHUT.includes(one.floor)).length;
  const things = cells.filter((one) => one.who === ELEPHANT || one.who === BASKET).length;
  const spare = cells.some((one) => one.floor === 'o') ? 1 : 0;
  const [low, high] = rangeOf(ask.role, partOf(ask.id)).full;
  const { places } = createLane(planOf(levelOf(board, ask.id)));
  const counts = [];
  for (let n = 3 + spare; n <= Math.min(MOST_PENGUINS, places - 2); n += 3) {
    const full = (n + things) / room;
    if (full >= low - 1e-9 && full <= high + 1e-9) counts.push(n);
  }
  if (!counts.length) return null;
  const free = shuffled(cells.filter((one) => !SHUT.includes(one.floor) && one.who === '.'), R);
  for (const one of free.slice(0, pick(counts, R))) Object.assign(one, { dealt: true, who: '?' });
  return deal(board, ask, R) && onPenguins(board, ask, R) ? board : null;
}

/** @returns {Board|null} a first board for this search */
export const draw = (ask, /** @type {Rng} */ R) => (ask.drawing ? fromDrawing(ask, R) : fromNothing(ask, R));

const swap = (a, b) => {
  for (const key of /** @type {const} */ (['who', 'dealt', 'ice'])) [a[key], b[key]] = [b[key], a[key]];
};
const other = (side) => (side === 'left' ? 'right' : 'left');

/**
 * The board with one small change, or null when the change came to nothing. With a drawing only
 * what it leaves open changes: who of the `?` stands where and with which hat, what the tool added,
 * and the side of Pip and of the basket's goal when the drawing does not say.
 * @returns {Board|null}
 */
export function nudge(/** @type {Board} */ board, /** @type {any} */ ask, /** @type {Rng} */ R) {
  const next = { ...board, cells: board.cells.map((one) => ({ .../** @type {Cell} */ (one) })) };
  const { cells } = next;
  const roll = R();
  if (roll < 0.65) {
    const movable = cells.filter((one) => (ask.drawing ? one.dealt : !SHUT.includes(one.floor)));
    if (movable.length < 2) return null;
    const a = pick(movable, R);
    const b = pick(movable, R);
    if (a.who === b.who && a.ice === b.ice) return null;
    swap(a, b);
  } else if (roll < 0.8) {
    return deal(next, ask, R) ? next : null;
  } else if (roll < 0.93) {
    const things = cells.filter((one) => '#o~'.includes(one.floor) && (!ask.drawing || one.added));
    const free = cells.filter((one) => one.floor === '.' && one.who === '.');
    if (!things.length || !free.length) return null;
    const from = pick(things, R);
    const to = pick(free, R);
    Object.assign(to, { floor: from.floor, added: from.added });
    Object.assign(from, { floor: '.', added: false });
  } else {
    const sides = /** @type {const} */ (['pip', 'goal']).filter((side) => next[side] && !ask.drawing?.[side]);
    if (!sides.length) return null;
    const side = pick(sides, R);
    next[side] = other(next[side]);
  }
  return next;
}

/** A drawing is checked before the search, so that a mistake is told and not only searched. */
export function drawingFaults(/** @type {Drawing} */ drawing) {
  const rows = drawing.rows ?? [];
  if (!rows.length || rows.some((row) => row.length !== rows[0].length)) return ['the rows have to be of one length'];
  const faults = [];
  const letters = [...rows.join('')];
  for (const letter of letters) if (!'.?rybg*RYBGEF'.includes(letter)) faults.push(`"${letter}" stands for nobody`);
  if (drawing.floor && drawing.floor.join('').length !== letters.length) faults.push('the floor does not fit the rows');
  const penguins = letters.filter((letter) => letter === '?' || isPenguinLetter(letter)).length;
  const hole = drawing.floor?.join('').includes('o') || drawing.ideas?.includes('hole') ? 1 : 0;
  if ((penguins - hole) % 3) faults.push(`${penguins} penguins cannot stand in rows of three${hole ? ' with one left over for the hole' : ''}`);
  for (const name of drawing.ideas ?? []) if (!TOOL_IDEAS.some((idea) => idea.name === name)) faults.push(`no idea "${name}"`);
  return faults;
}

/**
 * What no dealing of hats can change: the size, the lane and how full the floe is. Told at once,
 * and not only after a minute of searching.
 * @param {any} ask with its drawing @returns {string[]}
 */
export function fixedFaults(ask) {
  const board = draw(ask, rng(1));
  if (!board) return ['there is no room for what its ideas need, or the hats cannot fit'];
  const level = levelOf(board, ask.id);
  const faults = fitFaults(level);
  const part = partOf(ask.id);
  if (part === 1) return faults;
  const [low, high] = rangeOf(ask.role, part).full;
  const full = fullOf(level);
  const margin = (ask.drawing.outside ? JUST.full : 0) + 1e-9;
  if (full < low - margin || full > high + margin) {
    faults.push(`${Math.round(full * 100)}% full; a ${ask.role} of part ${part} is ${Math.round(low * 100)}% to ${Math.round(high * 100)}% full`);
  }
  return faults;
}

