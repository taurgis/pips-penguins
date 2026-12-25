/**
 * @file Part 15, levels 141 to 150: the northern lights, with the fish basket, blocks, snow and the
 * hole. Each level has a shape or a joke of its own, and the comment above it says what is
 * special. The hats were dealt by the level tools of `npm run levels around`.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The basket at the side: it rides along with every jump.
  { id: 141, place: 'aurora', role: 'show', dots: 1,
    rows: ['y...b', 'b.ybF', 'y.b.b', '.b...'],
    goal: 'right',
    plan: [{ a: 8, b: 13 }, { a: 5, b: 6 }, { a: 10, b: 15 }],
  },

  // A diamond: two slides to the back, then to the right and to the left.
  { id: 142, place: 'aurora', role: 'use', dots: 1,
    rows: ['..g..', '.*gb.', 'by.rr', '.gyr.', '..y..'],
    four: true,
    plan: [{ a: 11, b: 12 }, { a: 2, b: 3 }],
  },

  // A well with a block of ice, and the basket for a bucket.
  { id: 143, place: 'aurora', role: 'twist', dots: 2,
    rows: ['..y..', '.yygg', 'bF..y', 'ybbgy', '.....'],
    floor: ['.....', '.....', '...#.', '.....', '.....'],
    goal: 'left',
    plan: [{ a: 10, b: 15 }, { a: 4, b: 9 }, { a: 6, b: 11 }, { a: 14, b: 19 }],
  },

  // A hole near the back and two heaps of snow: one has to go through first.
  { id: 144, place: 'aurora', role: 'choice', dots: 2,
    rows: ['by..bb', '...bby', 'y.y..b', 'b...yy'],
    floor: ['..o...', '......', '....~.', '...~..'],
    plan: [{ a: 10, b: 11 }, { a: 12, b: 18 }, { a: 22, b: 23 }],
  },

  // A snow fort with the basket inside: two swaps clear it all.
  { id: 145, place: 'aurora', role: 'breather', dots: 1,
    rows: ['..gb..', 'yyb.gy', '.gbF..'],
    floor: ['......', '......', '.....~'],
    goal: 'right',
    plan: [{ a: 2, b: 3 }, { a: 4, b: 5 }],
  },

  // A treasure chest with the fish and the rainbow hat in it.
  { id: 146, place: 'aurora', role: 'think', dots: 2,
    rows: ['g.rg.r', '.gbrg.', 'rr.g*b', '.r.F.b'],
    goal: 'right',
    plan: [{ a: 3, b: 4 }, { a: 7, b: 8 }, { a: 7, b: 8 }, { a: 12, b: 13 }, { a: 0, b: 6 }],
  },

  // A tug of war with the sea elephant in the middle: Pip walks over and holds, and at last the sleeper
  // pulls.
  { id: 147, place: 'aurora', role: 'think', dots: 2,
    rows: ['yr.yr', 'brEby', 'b.b.r', '.r.b.', 'b...r'],
    pip: 'right',
    plan: [{ a: 11, b: 16, pip: 'right' }, { a: 4, b: 9 }, { a: 18, b: 23, pip: 'left' }, { a: 19, b: 24, pip: 'left' }, { a: 15, b: 20 }],
  },

  // Ice fishing: a hole in the ice, and one has to go through it.
  { id: 148, place: 'aurora', role: 'think', dots: 2,
    rows: ['yrr.Fg', 'r...g.', '.gy..y', '.gygg.'],
    floor: ['......', '......', '...o..', '......'],
    goal: 'right',
    plan: [{ a: 19, b: 20 }, { a: 0, b: 6 }, { a: 12, b: 13 }],
  },

  // A mask with a hole for a nose: here it pays to look two swaps ahead.
  { id: 149, place: 'aurora', role: 'peak', dots: 3,
    rows: ['rbbyb', '.r.b.', 'bbryy', '..*..'],
    floor: ['.....', '..o..', '.....', '.....'],
    plan: [{ a: 12, b: 17 }, { a: 3, b: 8 }, { a: 10, b: 15 }],
  },

  // A lantern of penguins with the fish for a light, the last feast under the northern lights.
  { id: 150, place: 'aurora', role: 'feast', dots: 1,
    rows: ['.yrg.', 'ggrgg', 'ggFrr', 'yGgyr', '..r..'],
    goal: 'right',
    plan: [{ a: 7, b: 8 }, { a: 5, b: 6 }, { a: 10, b: 15 }, { a: 0, b: 5 }],
  },
];
