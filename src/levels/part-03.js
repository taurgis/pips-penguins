/**
 * @file Part 3, levels 21 to 30: the snow slide with fresh snow, and Pip in between
 * (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment above it says
 * what is special. The hats and the heaps were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A slope: the first jump leans the floe, one penguin stops in the fresh snow, the others slide on.
  { id: 21, place: 'slide', role: 'show', dots: 1,
    rows: ['..r', 'r.g', '.rg', '.g.', '...'],
    floor: ['~~.', '...', '...', '...', 'x.x'],
    plan: [{ a: 10, b: 11 }, { a: 0, b: 1 }],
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
  // Slalom gates on a wide floe: the snow catches somebody at the first two slides.
  { id: 24, place: 'slide', role: 'choice', dots: 2,
    rows: ['y.ygy.', 'g...g.', 'bb.gbg', '....g.'],
    floor: ['.~...x', '......', '......', 'x.....'],
    plan: [{ a: 15, b: 16 }, { a: 2, b: 3 }, { a: 0, b: 1 }],
  },
  // A snowball: a rest, in which one jump sets off another.
  { id: 25, place: 'slide', role: 'breather', dots: 1,
    rows: ['ybyb.', 'yb.yy', '.y...'],
    floor: ['.~...', '..~..', '.....'],
    plan: [{ a: 2, b: 7 }, { a: 0, b: 5 }],
  },
  // A ski ramp: Pip holds first, and then the slide comes.
  { id: 26, place: 'slide', role: 'think', dots: 2,
    rows: ['yygg.', '.gbb.', '..ryb', '...rr'],
    floor: ['.....', '.....', '~~...', '.....'],
    pip: 'right',
    plan: [{ a: 1, b: 6, pip: 'left' }, { a: 9, b: 14, pip: 'left' }, { a: 12, b: 17, pip: 'left' }, { a: 10, b: 11 }],
  },
  // A woolly hat with ear flaps: somebody has to be left in the snow at the right moment.
  { id: 27, place: 'slide', role: 'think', dots: 2,
    rows: ['.bb.', 'bbgy', 'gybb', 'g..y', '....'],
    floor: ['....', '....', '....', '..~.', '....'],
    plan: [{ a: 5, b: 6 }, { a: 9, b: 10 }, { a: 4, b: 5 }],
  },
  // A ski track from corner to corner: Pip walks over and back first, and holds his side twice.
  { id: 28, place: 'slide', role: 'think', dots: 2,
    rows: ['br...', '.ryr.', '...by', 'yybyy'],
    floor: ['.....', '....~', '.~...', '.....'],
    pip: 'left',
    plan: [{ a: 17, b: 18, pip: 'right' }, { a: 8, b: 9, pip: 'left' }, { a: 3, b: 8, pip: 'left' }, { a: 2, b: 7 }],
  },
  // A mountain: a crowd at the foot, and Pip has to walk over before the first jump.
  { id: 29, place: 'slide', role: 'peak', dots: 3,
    rows: ['..b..', '.byg.', '.bry.', 'ggryr'],
    floor: ['.~...', '.....', '.....', '.....'],
    pip: 'right',
    plan: [{ a: 7, b: 8, pip: 'left' }, { a: 11, b: 16 }, { a: 0, b: 1, pip: 'left' }],
  },
  // The feast of the slope: twelve friends on a wide floe, and the snow catches two slides.
  { id: 30, place: 'slide', role: 'feast', dots: 1,
    rows: ['.rgryr', '.yrrgg', '.r.y..'],
    floor: ['~.....', '......', '....~.'],
    plan: [{ a: 2, b: 8 }, { a: 8, b: 9 }, { a: 16, b: 17 }],
  },
];
