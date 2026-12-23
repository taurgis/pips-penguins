/**
 * @file Part 16, levels 151 to 160: the snowstorm, where two floes come (docs/level-plan.md). Each
 * level has a shape or a joke of its own, and the comment above it says what is special. The hats
 * were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two bolts of lightning, one on each floe: a jump from one leaves the other floe as it is.
  { id: 151, place: 'storm', role: 'show', dots: 1,
    rows: ['..yb..', '.rybr.', 'rb..yr', 'r....r'],
    floes: 2,
    plan: [{ a: 6, b: 7 }, { a: 10, b: 11 }, { a: 14, b: 15 }],
    lesson: { idea: 'floes' },
  },

  // A wide smile that runs over both floes: the right one goes first, then both lean at once.
  { id: 152, place: 'storm', role: 'use', dots: 1,
    rows: ['g....y', 'g....y', '.rgryr'],
    floes: 2,
    plan: [{ a: 16, b: 17 }, { a: 13, b: 14 }],
  },

  // A chessboard and a wreath with snow in it: both floes, then each alone, then both again.
  { id: 153, place: 'storm', role: 'twist', dots: 2,
    rows: ['b.r.r.', '.b.g.r', 'r.rr.g', '.b..g.'],
    floor: ['......', '....~.', '......', '.....~'],
    floes: 2,
    plan: [{ a: 12, b: 13 }, { a: 10, b: 11 }, { a: 12, b: 18 }, { a: 4, b: 10 }],
  },

  // Two wreaths with snow to stop in: one first swap is wrong.
  { id: 154, place: 'storm', role: 'choice', dots: 2,
    rows: ['.r..b.', 'g.rr.b', 'g.yy.y', '.g..b.'],
    floor: ['......', '.~....', '......', '~.....'],
    floes: 2,
    plan: [{ a: 1, b: 7 }, { a: 14, b: 15 }, { a: 17, b: 23 }],
  },

  // The letters H and X, with a frozen friend in the middle of the H: a rest with a chain.
  { id: 155, place: 'storm', role: 'breather', dots: 1,
    rows: ['y.yg.y', 'yYy.g.', 'b.bb.g'],
    floes: 2,
    plan: [{ a: 12, b: 13 }, { a: 4, b: 5 }, { a: 2, b: 3 }],
  },

  // A heart and a ring: Pip holds the floe he stands at, so he has to go over to the other one.
  { id: 156, place: 'storm', role: 'think', dots: 2,
    rows: ['b.b.g.', 'bygb.y', 'ygyb.y', '.b..y.'],
    floes: 2,
    pip: 'right',
    plan: [{ a: 7, b: 13 }, { a: 2, b: 3, pip: 'left' }, { a: 3, b: 9 }, { a: 12, b: 18 }],
  },

  // Three lines of friends with the water between them: two of the three swaps go over the water.
  { id: 157, place: 'storm', role: 'think', dots: 2,
    rows: ['bb..by', '.rryr.', 'yy..yy'],
    floes: 2,
    plan: [{ a: 9, b: 10 }, { a: 2, b: 3 }, { a: 14, b: 15 }],
  },

  // A winding path and a stair: the hat for everybody sits in the path, and only two other hats.
  { id: 158, place: 'storm', role: 'think', dots: 2,
    rows: ['b*g..g', '..b..b', 'g...bb', 'gbbgbg'],
    floes: 2,
    plan: [{ a: 2, b: 8 }, { a: 22, b: 23 }, { a: 15, b: 21 }, { a: 5, b: 11 }],
  },

  // A snowman and a crown: the hardest of this part, where Pip goes over after two swaps.
  { id: 159, place: 'storm', role: 'peak', dots: 3,
    rows: ['.y....', 'grrg.g', '.g.r.g', 'yyrrgr'],
    floes: 2,
    pip: 'right',
    plan: [{ a: 8, b: 9 }, { a: 7, b: 13 }, { a: 22, b: 23, pip: 'left' }, { a: 13, b: 19 }, { a: 0, b: 6 }],
  },

  // Two big hearts full of friends: the feast, with eighteen penguins and four hats.
  { id: 160, place: 'storm', role: 'feast', dots: 1,
    rows: ['r.gy.b', 'rbgygb', 'brybgg', '.g..b.'],
    floes: 2,
    plan: [{ a: 12, b: 13 }, { a: 14, b: 15 }, { a: 14, b: 20 }, { a: 17, b: 23 }],
  },
];
