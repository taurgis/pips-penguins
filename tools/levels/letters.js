/** @file The letters of a level's rows and floor (contracts.js, `Level`), for the tools. */

/** @typedef {import('../../src/contracts.js').Level} Level */

export const HAT_LETTERS = Object.freeze(['r', 'y', 'b', 'g']);
export const STAR = '*';
export const ELEPHANT = 'E';
export const BASKET = 'F';
/** Floor on which nobody can stand: no floe, a block, a hole. */
export const SHUT = 'x#o';

/** Who stands where, as one list of letters. */
export const whoOf = (/** @type {Level} */ level) => [...level.rows.join('')];

/** The floor as one list of letters, plain where the level leaves it out. */
export const floorOf = (/** @type {Level} */ level) =>
  [...(level.floor?.join('') ?? '.'.repeat(level.rows.join('').length))];

export const isPenguinLetter = (/** @type {string} */ letter) => /^[rybgRYBG*]$/.test(letter);
export const isFrozenLetter = (/** @type {string} */ letter) => /^[RYBG]$/.test(letter);

export const penguinsIn = (/** @type {Level} */ level) => whoOf(level).filter(isPenguinLetter).length;

/** One text per row. */
export const rowsFrom = (/** @type {string[]} */ list, /** @type {number} */ width) =>
  Array.from({ length: list.length / width }, (_, y) => list.slice(y * width, (y + 1) * width).join(''));

/** The level with other rows: each letter of `rows` through `change`. */
export const withWho = (/** @type {Level} */ level, /** @type {(letter: string, at: number) => string} */ change) =>
  ({ ...level, rows: rowsFrom(whoOf(level).map(change), level.rows[0].length) });

/** The level with a kind of floor made plain. */
export function withoutFloor(/** @type {Level} */ level, /** @type {string} */ kind) {
  const floor = floorOf(level).map((letter) => (letter === kind ? '.' : letter));
  const { floor: _, ...rest } = level;
  return floor.every((letter) => letter === '.') ? rest : { ...rest, floor: rowsFrom(floor, level.rows[0].length) };
}
