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

  // A chessboard and a wreath with snow in it: one floe, then both, then the other, and both again.
  { id: 153, place: 'storm', role: 'twist', dots: 2,
    rows: ['b.b.b.', '.b.y.r', 'b.yr.y', '.b..r.'],
    floor: ['......', '....~.', '......', '.....~'],
    floes: 2,
    plan: [{ a: 12, b: 13 }, { a: 3, b: 4 }, { a: 16, b: 17 }, { a: 10, b: 16 }],
  },

  // Two wreaths with snow to stop in: not every first swap is right.
  { id: 154, place: 'storm', role: 'choice', dots: 2,
    rows: ['..yyb.', 'y....b', '.bb.bb', '.yb...', 'b.y.by'],
    floor: ['.....~', '.~....', '......', '......', '......'],
    floes: 2,
    plan: [{ a: 4, b: 5 }, { a: 20, b: 26 }, { a: 1, b: 7 }, { a: 21, b: 27 }],
  },

  // The letters H and X, with a frozen friend in the middle of the H: a rest with a chain.
  { id: 155, place: 'storm', role: 'breather', dots: 1,
    rows: ['y.yg.y', 'yYy.g.', 'b.bb.g'],
    floes: 2,
    plan: [{ a: 12, b: 13 }, { a: 4, b: 5 }, { a: 2, b: 3 }],
  },

  // A heart and a ring: Pip walks over and holds the floe he stands at.
  { id: 156, place: 'storm', role: 'think', dots: 2,
    rows: ['g.y.y.', 'gyrr.r', 'rgrr.y', '.y..y.'],
    floes: 2,
    pip: 'right',
    plan: [{ a: 10, b: 11 }, { a: 12, b: 13, pip: 'right' }, { a: 5, b: 11, pip: 'left' }, { a: 14, b: 20 }],
  },

  // Three lines of friends with the water between them: two of the three swaps go over the water.
  { id: 157, place: 'storm', role: 'think', dots: 2,
    rows: ['gb..bb', '.gyyb.', 'gb..yb'],
    floes: 2,
    plan: [{ a: 10, b: 16 }, { a: 2, b: 3 }, { a: 14, b: 15 }],
  },

  // A winding path and a stair: the hat for everybody sits in the path, and only two other hats.
  { id: 158, place: 'storm', role: 'think', dots: 2,
    rows: ['y*b..y', '..y..b', 'b...yy', 'byybby'],
    floes: 2,
    plan: [{ a: 2, b: 8 }, { a: 5, b: 11 }, { a: 15, b: 21 }, { a: 3, b: 9 }],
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
    rows: ['r.rg.b', 'ygygrb', 'yrrbry', '.y..y.'],
    floes: 2,
    plan: [{ a: 15, b: 16 }, { a: 16, b: 17 }, { a: 8, b: 9 }, { a: 3, b: 9 }],
  },
];
