/**
 * @file Part 4, levels 31 to 40: the snow slide with the ice block, and fresh snow and Pip again
 * (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment above it says
 * what is special. The hats were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A wide floe with two blocks of ice: somebody bumps into one, and right there a row forms.
  { id: 31, place: 'slide', role: 'show', dots: 1,
    rows: ['r.gg.', '..r.g', '..rgg', 'g....'],
    floor: ['....#', '.....', '.....', '.#...'],
    plan: [{ a: 8, b: 9 }, { a: 0, b: 5 }],
    lesson: { idea: 'block' },
  },
  // A fish with an ice block for its eye: they slide one way, then the other, past the block.
  { id: 32, place: 'slide', role: 'use', dots: 1,
    rows: ['g..gb.', 'ygygyb', 'g..bg.', '......'],
    floor: ['..#...', '......', '......', '......'],
    plan: [{ a: 15, b: 16 }, { a: 6, b: 7 }],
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
    plan: [{ a: 7, b: 8 }, { a: 8, b: 9 }, { a: 10, b: 15 }],
  },
  // A nest with a block of ice at its side: a rest, with one jump that sets off another.
  { id: 35, place: 'slide', role: 'breather', dots: 1,
    rows: ['ry.ry', 'y.gg.', '..rrg', 'r..r.'],
    floor: ['.....', '....#', '.....', '.....'],
    plan: [{ a: 3, b: 8 }, { a: 0, b: 5 }, { a: 2, b: 3 }],
  },
  // A snow fort behind two walls of ice: Pip has to get to the other side for the third jump.
  { id: 36, place: 'slide', role: 'think', dots: 2,
    rows: ['y.by.b', 'byggby', 'gb..yb', '.y....'],
    floor: ['......', '......', '..##..', '......'],
    pip: 'left',
    plan: [{ a: 10, b: 11, pip: 'left' }, { a: 6, b: 7, pip: 'left' }, { a: 6, b: 12, pip: 'right' }, { a: 0, b: 6, pip: 'right' }],
  },
  // A ladder with a block of ice and two heaps of snow for rungs: the snow keeps one for later.
  { id: 37, place: 'slide', role: 'think', dots: 2,
    rows: ['gy...', 'yg.gy', 'y.y.g', 'g..yg'],
    floor: ['.....', '.....', '.#.~.', '...~.'],
    plan: [{ a: 8, b: 9 }, { a: 0, b: 1 }, { a: 10, b: 15 }, { a: 8, b: 9 }],
  },
  // A long bridge around one block: Pip crosses over between the jumps.
  { id: 38, place: 'slide', role: 'think', dots: 2,
    rows: ['ryb.by', 'rb..by', 'b...rb'],
    floor: ['......', '..#...', '......'],
    pip: 'right',
    plan: [{ a: 16, b: 17, pip: 'left' }, { a: 12, b: 13, pip: 'left' }, { a: 0, b: 1, pip: 'right' }, { a: 3, b: 9 }],
  },
  // A bow tie on a wide floe: a chain at the first jump, if it is the right one.
  { id: 39, place: 'slide', role: 'peak', dots: 3,
    rows: ['rb..br', '.rbrb.', '.rbr..', 'bb..bb'],
    floor: ['......', '......', '#...~.', '..~...'],
    plan: [{ a: 0, b: 1 }, { a: 4, b: 5 }, { a: 17, b: 23 }, { a: 18, b: 19 }],
  },
  // An igloo built round one block of ice: the feast, with eighteen friends.
  { id: 40, place: 'slide', role: 'feast', dots: 1,
    rows: ['.yry.', 'bybrb', 'yr.yr', 'grrgy', '..g..'],
    floor: ['.....', '.....', '..#..', '.....', '.....'],
    plan: [{ a: 10, b: 11 }, { a: 13, b: 14 }, { a: 4, b: 9 }, { a: 10, b: 15 }],
  },
];
