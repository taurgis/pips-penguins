/** Levels that pass every rule, found with the finder, for the tests of the level tools. */

/** @type {import('../../src/contracts.js').Level} */
export const USE = {
  id: 12, place: 'floe', role: 'use', dots: 1,
  rows: ['r.yr', 'ryr.', 'ybrr', 'b...', '.b..'], pip: 'left',
  plan: [{ a: 2, b: 3, pip: 'left' }, { a: 8, b: 9, pip: 'left' }],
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
  rows: ['.b.', 'rrb', 'rr.', '..b', 'rr.'],
  floor: ['...', '...', '...', '...', '..x'], pip: 'left',
  plan: [{ a: 9, b: 12, pip: 'left' }, { a: 10, b: 13, pip: 'right' }, { a: 8, b: 11 }],
};
/** @type {import('../../src/contracts.js').Level} */
export const SNOWY = {
  id: 21, place: 'slide', role: 'show', dots: 1,
  rows: ['.y..', 'r.ry', '.ry.'], floor: ['....', '....', '~.~.'],
  plan: [{ a: 5, b: 9 }, { a: 10, b: 11 }],
};
