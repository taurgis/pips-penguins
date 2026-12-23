/**
 * @file Part 4, levels 31 to 40: the snow slide with the ice block, and fresh snow and Pip again
 * (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment above it says
 * what is special. The hats were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two corners and one block: somebody bumps into it, and right there a row forms.
  { id: 31, place: 'slide', role: 'show', dots: 1,
    rows: ['yr..', 'yr..', '..gr', '..gy', '.g..'],
    floor: ['....', '....', '#...', '....', '....'],
    plan: [{ a: 17, b: 18 }, { a: 11, b: 15 }],
    lesson: { idea: 'block' },
  },
  // A fish with an ice block for its eye: they slide the other way, and it stops them.
  { id: 32, place: 'slide', role: 'use', dots: 1,
    rows: ['g..rb.', 'rbbrbg', 'b..bg.', '......'],
    floor: ['..#...', '......', '......', '......'],
    plan: [{ a: 6, b: 12 }, { a: 3, b: 4 }, { a: 0, b: 1 }],
  },
  // A chair lift: two seats on a cable, with blocks of ice and snow underneath.
  { id: 33, place: 'slide', role: 'twist', dots: 2,
    rows: ['b...y', 'ygbgg', 'b...y', '.....'],
    floor: ['...~.', '.....', '.~#..', '#....'],
    plan: [{ a: 6, b: 7 }, { a: 5, b: 6 }, { a: 3, b: 4 }],
  },
  // A window with a block in the middle: three first swaps out of four are wrong.
  { id: 34, place: 'slide', role: 'choice', dots: 2,
    rows: ['.....', 'rrgry', 'r...g', 'yrryg', '.....'],
    floor: ['.....', '.....', '..#..', '.....', '.....'],
    plan: [{ a: 10, b: 15 }, { a: 7, b: 8 }, { a: 8, b: 9 }],
  },
  // A nest with an egg of ice: a rest, with one jump that sets off another.
  { id: 35, place: 'slide', role: 'breather', dots: 1,
    rows: ['y...r', 'y...r', 'rbyyb', '.yyb.'],
    floor: ['.....', '..#..', '.....', '.....'],
    plan: [{ a: 13, b: 18 }, { a: 11, b: 12 }, { a: 10, b: 11 }],
  },
  // A snow fort behind two walls of ice: Pip has to walk again and again.
  { id: 36, place: 'slide', role: 'think', dots: 2,
    rows: ['b.rb.y', 'yrbgbg', 'ry..gb', '.b....'],
    floor: ['......', '......', '..##..', '......'],
    pip: 'left',
    plan: [{ a: 3, b: 9, pip: 'left' }, { a: 12, b: 13, pip: 'right' }, { a: 10, b: 11, pip: 'left' }, { a: 0, b: 1, pip: 'right' }, { a: 5, b: 11 }],
  },
  // A ladder with two blocks for rungs: the snow keeps one for later.
  { id: 37, place: 'slide', role: 'think', dots: 2,
    rows: ['g.r.', 'brg.', 'g.rb', 'yyby', '....'],
    floor: ['.#..', '...~', '.#..', '....', '...~'],
    plan: [{ a: 5, b: 6 }, { a: 4, b: 5 }, { a: 14, b: 15 }],
  },
  // A long bridge around one block: Pip crosses over between the jumps.
  { id: 38, place: 'slide', role: 'think', dots: 2,
    rows: ['ygr.yg', 'rg..gy', 'g...rg'],
    floor: ['......', '..#...', '......'],
    pip: 'right',
    plan: [{ a: 12, b: 13 }, { a: 10, b: 11, pip: 'left' }, { a: 0, b: 1, pip: 'left' }, { a: 3, b: 9 }],
  },
  // A bow tie on a wide floe: a chain of three, if the first row is the right one.
  { id: 39, place: 'slide', role: 'peak', dots: 3,
    rows: ['by..by', '.byby.', '.ybb..', 'rr..yr'],
    floor: ['......', '......', '#...~.', '..~...'],
    plan: [{ a: 3, b: 4 }, { a: 20, b: 21 }, { a: 17, b: 23 }],
  },
  // An igloo built round one block of ice: the feast, with eighteen friends.
  { id: 40, place: 'slide', role: 'feast', dots: 1,
    rows: ['.ybg.', 'gyrgb', 'gr.rg', 'ryrbr', '..g..'],
    floor: ['.....', '.....', '..#..', '.....', '.....'],
    plan: [{ a: 13, b: 14 }, { a: 13, b: 18 }, { a: 15, b: 20 }, { a: 10, b: 15 }, { a: 9, b: 14 }],
  },
];
