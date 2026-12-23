/**
 * @file Part 2, levels 11 to 20: the sunny floe with Pip who helps (docs/level-plan.md). Each level
 * has a shape or a joke of its own, and the comment above it says what is special. The hats were
 * dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A tree of penguins: Pip holds his side for the first jump, then the other side comes up.
  { id: 11, place: 'floe', role: 'show', dots: 1,
    rows: ['..r..', '.yrb.', '.y.b.', '.byr.'],
    pip: 'left',
    plan: [{ a: 16, b: 17, pip: 'left' }, { a: 17, b: 18, pip: 'left' }, { a: 10, b: 15 }],
    lesson: { idea: 'pip' } },

  // Five as on a die: before the second jump Pip has to get to the other side.
  { id: 12, place: 'floe', role: 'use', dots: 1,
    rows: ['bb.by', '..y..', 'by.bb'],
    pip: 'right',
    plan: [{ a: 2, b: 3, pip: 'right' }, { a: 11, b: 12, pip: 'left' }] },

  // A big T: a jump from the middle leaves the floe level, then Pip goes over and holds.
  { id: 13, place: 'floe', role: 'twist', dots: 2,
    rows: ['brbrr', '..g..', '.gbg.'],
    pip: 'left',
    plan: [{ a: 7, b: 12 }, { a: 1, b: 2, pip: 'right' }, { a: 2, b: 7 }] },

  // An hourglass, narrow and tall: one first swap is wrong, and after the right one Pip goes over.
  { id: 14, place: 'floe', role: 'choice', dots: 2,
    rows: ['g..r', 'r..g', '.rg.', '.gg.', '.g..'],
    pip: 'right',
    plan: [{ a: 9, b: 10, pip: 'right' }, { a: 6, b: 7, pip: 'left' }, { a: 8, b: 12 }] },

  // A smiling face: a rest, in which the second jump sets off another.
  { id: 15, place: 'floe', role: 'breather', dots: 1,
    rows: ['ry.yy', '.r.r.', 'r...y', '.ryyr'],
    pip: 'left',
    plan: [{ a: 5, b: 6 }, { a: 14, b: 19, pip: 'left' }] },

  // A stair: two jumps with Pip where he is, and only then does he go over.
  { id: 16, place: 'floe', role: 'think', dots: 2,
    rows: ['ggygg', 'ygbb.', 'yb...', 'g....'],
    pip: 'left',
    plan: [{ a: 1, b: 2 }, { a: 6, b: 11 }, { a: 0, b: 1, pip: 'right' }, { a: 4, b: 9 }] },

  // A draughts board: Pip goes over, and back again.
  { id: 17, place: 'floe', role: 'think', dots: 2,
    rows: ['b.b.g', '.b.g.', 'g.b.b', 'gg.gb'],
    pip: 'left',
    plan: [{ a: 6, b: 7 }, { a: 17, b: 18, pip: 'right' }, { a: 13, b: 14, pip: 'left' }, { a: 0, b: 5 }] },

  // Four little groups, one in each corner: the last ones are far apart.
  { id: 18, place: 'floe', role: 'think', dots: 2,
    rows: ['gg.gg', 'rr.rg', '.....', 'yg.yy'],
    pip: 'right',
    plan: [{ a: 2, b: 3, pip: 'right' }, { a: 16, b: 17, pip: 'left' }, { a: 10, b: 15 }] },

  // A crowd on a floe with bitten corners: the same two places twice, with Pip on each side.
  { id: 19, place: 'floe', role: 'peak', dots: 3,
    rows: ['.bry.', 'yy.rr', 'gg.bg', '..b..'],
    floor: ['x...x', '.....', '.....', 'x...x'],
    pip: 'left',
    plan: [{ a: 2, b: 7, pip: 'left' }, { a: 2, b: 7, pip: 'right' }, { a: 3, b: 8, pip: 'left' }] },

  // A heart of friends: the feast, with eighteen penguins and four hats.
  { id: 20, place: 'floe', role: 'feast', dots: 1,
    rows: ['bg.yy', 'rybyg', 'ygrgb', '.grg.', '..y..'],
    pip: 'left',
    plan: [
      { a: 1, b: 6, pip: 'left' }, { a: 8, b: 9, pip: 'left' }, { a: 10, b: 11, pip: 'right' },
      { a: 8, b: 9, pip: 'left' }, { a: 15, b: 20 },
    ] },
];
