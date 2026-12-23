/**
 * @file Part 3, levels 21 to 30: the snow slide with fresh snow, and Pip in between
 * (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment above it says
 * what is special. The hats and the heaps were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A slope: the first jump leans the floe, one penguin stops in the fresh snow, the others slide on.
  { id: 21, place: 'slide', role: 'show', dots: 1,
    rows: ['ryb..', '.yrb.', '..ybr', '.....'],
    floor: ['.....', '.....', '.~...', '.....'],
    plan: [{ a: 2, b: 3 }, { a: 5, b: 6 }],
    lesson: { idea: 'snow' },
  },
  // An arrow down the slope: now they slide the other way, and again the heap holds one back.
  { id: 22, place: 'slide', role: 'use', dots: 1,
    rows: ['..gy.', 'ggryr', '..yr.'],
    floor: ['.....', '.....', '.~..~'],
    plan: [{ a: 2, b: 7 }, { a: 3, b: 4 }],
  },
  // A fir tree: a jump from the middle first, then the tip of the tree drops into the snow.
  { id: 23, place: 'slide', role: 'twist', dots: 2,
    rows: ['..b..', '.brr.', 'byyry', '.....'],
    floor: ['.~...', '.....', '.....', '.....'],
    plan: [{ a: 13, b: 14 }, { a: 9, b: 14 }, { a: 0, b: 1 }],
  },
  // Slalom gates, tall and narrow: one first swap is wrong.
  { id: 24, place: 'slide', role: 'choice', dots: 2,
    rows: ['gb..', 'gb..', '..br', '..rg', '..r.'],
    floor: ['....', '...~', '~...', '....', '....'],
    plan: [{ a: 10, b: 11 }, { a: 8, b: 9 }, { a: 11, b: 15 }],
  },
  // A snowball: a rest, in which one jump sets off another.
  { id: 25, place: 'slide', role: 'breather', dots: 1,
    rows: ['.yg.', 'bygg', 'gbyg', '.gb.'],
    floor: ['....', '....', '....', '~..~'],
    plan: [{ a: 9, b: 10 }, { a: 4, b: 5 }],
  },
  // A ski ramp: the floe stays level for a long time, and Pip has to move before the slide comes.
  { id: 26, place: 'slide', role: 'think', dots: 2,
    rows: ['ggbr.', '.rgb.', '..grb', '...gg'],
    floor: ['.....', '.....', '~~...', '.....'],
    pip: 'right',
    plan: [{ a: 12, b: 17, pip: 'right' }, { a: 2, b: 7, pip: 'left' }, { a: 9, b: 14, pip: 'left' }, { a: 10, b: 11 }],
  },
  // A woolly hat with ear flaps: somebody has to be left in the snow at the right moment.
  { id: 27, place: 'slide', role: 'think', dots: 2,
    rows: ['.yy.', 'bgyy', 'ygbb', 'g..y', '....'],
    floor: ['....', '....', '....', '..~.', '....'],
    plan: [{ a: 12, b: 13 }, { a: 11, b: 15 }, { a: 4, b: 5 }, { a: 14, b: 15 }],
  },
  // A ski track from corner to corner, in two hats only: Pip walks after the first jump.
  { id: 28, place: 'slide', role: 'think', dots: 2,
    rows: ['yb...', '.byb.', '...by', 'bybyy'],
    floor: ['.....', '....~', '.~...', '.....'],
    pip: 'left',
    plan: [{ a: 16, b: 17, pip: 'left' }, { a: 10, b: 11, pip: 'right' }, { a: 13, b: 14, pip: 'right' }, { a: 14, b: 19 }],
  },
  // A mountain: a crowd at the foot, and after the first jump Pip has to walk to the other side.
  { id: 29, place: 'slide', role: 'peak', dots: 3,
    rows: ['..y..', '.byr.', '.yrr.', 'rrbbr'],
    floor: ['.~...', '.....', '.....', '.....'],
    pip: 'right',
    plan: [{ a: 12, b: 17, pip: 'right' }, { a: 7, b: 8, pip: 'left' }, { a: 0, b: 1 }],
  },
  // A snowman of eighteen friends: the feast, with a chain at the first jump.
  { id: 30, place: 'slide', role: 'feast', dots: 1,
    rows: ['.gyy.', '.ygy.', 'yrbgr', 'bbyrr', '.r.r.'],
    floor: ['....~', '.....', '.....', '.....', '.....'],
    plan: [{ a: 12, b: 17 }, { a: 0, b: 1 }, { a: 13, b: 14 }],
  },
];
