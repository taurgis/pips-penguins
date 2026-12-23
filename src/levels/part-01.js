/**
 * @file Part 1, levels 1 to 10: the sunny floe and the game itself (docs/onboarding.md section 2).
 * These are the levels of the sketch that the owner approved with the game plan
 * (docs/reference/rules/levels.mjs). Their order and their sentences lead.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // One swipe down, and three of the same hats stand in a row.
  { id: 1, place: 'floe', rows: ['.r..', 'r.r.', '....'], plan: [{ a: 1, b: 5 }], role: 'show', dots: 1,
    lesson: { idea: 'row', say: 'level1.say', win: 'level1.win', hand: true } },

  // One swap: three jump, the others slide, and by themselves three more jump.
  { id: 2, place: 'floe', rows: ['.r.y', 'y.r.', 'y.r.'], plan: [{ a: 1, b: 2 }], role: 'use', dots: 1,
    lesson: { idea: 'tip', say: 'level2.say', win: 'level2.win' } },

  // To and fro: where they jump, it comes up, three times.
  { id: 3, place: 'floe', rows: ['r..b', 'ry..', 'b.yb', 'r.y.'],
    plan: [{ a: 5, b: 6 }, { a: 8, b: 12 }, { a: 3, b: 7 }], role: 'twist', dots: 2,
    lesson: { idea: 'tip', say: 'level3.say', win: 'level3.win' } },

  // Who jumps first: the first place where it can get stuck.
  { id: 4, place: 'floe', rows: ['.ry.', '.r.y', '.byb', 'r.b.'],
    plan: [{ a: 10, b: 14 }, { a: 8, b: 12 }, { a: 11, b: 15 }], role: 'choice', dots: 2,
    lesson: { idea: 'order', say: 'level4.say', win: 'level4.win' } },

  // Rest: one jump becomes a chain of three.
  { id: 5, place: 'floe', rows: ['r.r..', 'r.rby', '.y.rb', 'r.y.b'], plan: [{ a: 8, b: 9 }, { a: 10, b: 15 }],
    role: 'breather', dots: 1, lesson: { idea: 'order', say: 'level5.say', win: 'level5.win' } },

  // Six swaps to choose from: holding halfway shows which one to take.
  { id: 6, place: 'floe', rows: ['yy..', 'ryr.', 'yryr', 'rr.y'],
    plan: [{ a: 4, b: 5 }, { a: 14, b: 15 }, { a: 0, b: 4 }], role: 'think', dots: 2,
    lesson: { idea: 'order', say: 'level6.say', win: 'level6.win' } },

  // A jump from the middle keeps the floe level.
  { id: 7, place: 'floe', rows: ['..rr.', 'r..ry', 'yrbbr', '.b.y.'],
    plan: [{ a: 11, b: 16 }, { a: 13, b: 14 }, { a: 10, b: 11 }, { a: 14, b: 19 }], role: 'think', dots: 2,
    lesson: { idea: 'middle', say: 'level7.say', win: 'level7.win' } },

  // Rest: one jump after which it goes on by itself.
  { id: 8, place: 'floe', rows: ['yb.ry', 'ybry.', '.y.by', 'rr.rr'], plan: [{ a: 16, b: 17 }, { a: 10, b: 15 }],
    role: 'breather', dots: 1, lesson: { idea: 'order', say: 'level8.say', win: 'level8.win' } },

  // The hardest of the ten: a row may wait.
  { id: 9, place: 'floe', rows: ['r...y', 'b..yr', 'rbyry', 'rybry'],
    plan: [{ a: 0, b: 5 }, { a: 4, b: 9 }, { a: 10, b: 11 }, { a: 3, b: 8 }, { a: 0, b: 5 }], role: 'peak', dots: 3,
    lesson: { idea: 'order', say: 'level9.say', win: 'level9.win' } },

  // A feast: eighteen penguins and four hats.
  { id: 10, place: 'floe', rows: ['byg.g', '.gyrr', 'rybby', '....y', 'rryr.'],
    plan: [{ a: 22, b: 23 }, { a: 2, b: 7 }, { a: 5, b: 10 }], role: 'feast', dots: 1,
    lesson: { idea: 'party', say: 'level10.say', win: 'level10.win' } },
];
