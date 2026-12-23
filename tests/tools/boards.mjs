/** Levels that pass every rule, found with the finder, for the tests of the level tools. */

/** @type {import('../../src/contracts.js').Level} */
export const USE = {
  id: 12, place: 'floe', role: 'use', dots: 1,
  rows: ['r.yr', 'ryr.', 'ybrr', 'b...', '.b..'], pip: 'right',
  plan: [{ a: 12, b: 13, pip: 'right' }, { a: 9, b: 10 }],
};
/** @type {import('../../src/contracts.js').Level} */
export const TWIST = {
  id: 13, place: 'floe', role: 'twist', dots: 2,
  rows: ['.rbgg.', 'grb.b.', 'r.....'], pip: 'right',
  plan: [{ a: 12, b: 13, pip: 'right' }, { a: 3, b: 9 }],
};
/** @type {import('../../src/contracts.js').Level} */
export const THINK = {
  id: 16, place: 'floe', role: 'think', dots: 2,
  rows: ['.yygy', 'gbg..', 'y.yyb', 'gg.gb', '.....'],
  floor: ['.....', '.....', '.....', '.....', '....x'], pip: 'left',
  plan: [{ a: 17, b: 18, pip: 'right' }, { a: 8, b: 9, pip: 'left' }, { a: 2, b: 7, pip: 'right' }],
};
/** @type {import('../../src/contracts.js').Level} */
export const SNOWY = {
  id: 21, place: 'slide', role: 'show', dots: 1,
  rows: ['..r.', '...b', 'rbbr'], floor: ['.~..', '....', '....'],
  plan: [{ a: 7, b: 11 }, { a: 0, b: 1 }],
};
