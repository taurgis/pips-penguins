/**
 * @file The first three levels of the sketch, so that the game can be played
 * before the levels are there (docs/reference/rules/levels.mjs). Package D1 takes
 * this file away and puts the real levels in its place.
 */

/** @type {import('../contracts.js').Level[]} */
export const STUB = [
  { id: 1, place: 'floe', rows: ['.r..', 'r.r.', '....'], plan: [{ a: 1, b: 5 }], role: 'show', dots: 1,
    lesson: { idea: 'row', hand: true } },
  { id: 2, place: 'floe', rows: ['.r.y', 'y.r.', 'y.r.'], plan: [{ a: 1, b: 2 }], role: 'use', dots: 1,
    lesson: { idea: 'tip' } },
  { id: 3, place: 'floe', rows: ['r..b', 'ry..', 'b.yb', 'r.y.'], plan: [{ a: 5, b: 6 }, { a: 8, b: 12 }, { a: 3, b: 7 }],
    role: 'twist', dots: 2, lesson: { idea: 'tip' } },
];
