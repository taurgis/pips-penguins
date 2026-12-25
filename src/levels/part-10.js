/**
 * @file Part 10, levels 91 to 100: the whale bay, with a hole in the ice (docs/level-plan.md). One
 * penguin has no two friends and has to leave through it. Each level has a shape or a joke of its
 * own, and the comment above it says what is special. The hats were dealt by
 * `npm run levels around` on drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A castle with a hole in its courtyard: the first jump sends a penguin straight down it, then two rows
  // jump.
  { id: 91, place: 'bay', role: 'show', dots: 1,
    rows: ['.....', 'y...g', 'gybbg', 'y.g.b', '.....'],
    floor: ['.....', '.....', '.....', '...o.', '.....'],
    plan: [{ a: 10, b: 11 }, { a: 14, b: 19 }],
    lesson: { idea: 'hole' },
  },

  // A fork with the hole in the far corner: the first jump sends a penguin round to the corner and down.
  { id: 92, place: 'bay', role: 'use', dots: 1,
    rows: ['..r..', '.ygr.', 'g.y.r', 'y.g.r'],
    floor: ['o....', '.....', '.....', '.....'],
    plan: [{ a: 8, b: 9 }, { a: 10, b: 11 }],
  },

  // A gate with a hole and two heaps of snow: the first slide sends one down the hole, and the snow stops
  // another.
  { id: 93, place: 'bay', role: 'twist', dots: 2,
    rows: ['....gb', '.r.brg', 'r.r.bg'],
    floor: ['.~....', '......', '.o.~..'],
    plan: [{ a: 4, b: 5 }, { a: 10, b: 11 }, { a: 9, b: 15 }],
  },

  // A tall floe with a block of ice by the hole: choose what goes first.
  { id: 94, place: 'bay', role: 'choice', dots: 2,
    rows: ['g.yy.', '.yr..', 'y.r.g', 'y.g.r', '.yg..'],
    floor: ['.o...', '....#', '.....', '.....', '.....'],
    plan: [{ a: 20, b: 21 }, { a: 2, b: 7 }, { a: 18, b: 19 }],
  },

  // A long low floe with two penguins in ice and the hole at its end: the second jump melts the ice and sends
  // a penguin down.
  { id: 95, place: 'bay', role: 'breather', dots: 1,
    rows: ['g.gG..', 'bBgbr.', '..rr..'],
    floor: ['.....o', '......', '......'],
    plan: [{ a: 10, b: 16 }, { a: 2, b: 8 }],
  },

  // A ladder of penguins above a hole: the first jump already sends somebody down.
  { id: 96, place: 'bay', role: 'think', dots: 2,
    rows: ['rrg', 'g.r', 'grr', 'r.g', '...'],
    floor: ['...', '...', '...', '.o.', '...'],
    plan: [{ a: 1, b: 2 }, { a: 0, b: 1 }, { a: 0, b: 3 }],
  },

  // Front and back: the first jump tips to the front and sends one through the hole, the last one to the
  // back.
  { id: 97, place: 'bay', role: 'think', dots: 2,
    rows: ['.r.b.', 'brr.r', 'rg.gg', 'gbr..', 'gbg..'],
    floor: ['.....', '...o.', '.....', '.....', '.....'],
    four: true,
    plan: [{ a: 5, b: 10 }, { a: 10, b: 11 }, { a: 20, b: 21 }],
  },

  // A shoal of herring between a hole and two heaps of snow: the snow catches some of them, the
  // hole takes one.
  { id: 98, place: 'bay', role: 'think', dots: 2,
    rows: ['.gb..g', 'gbbgb.', '.gg...'],
    floor: ['...o~.', '.....~', '......'],
    plan: [{ a: 6, b: 7 }, { a: 8, b: 9 }, { a: 4, b: 5 }],
  },

  // A ring of sleepy penguins with two blocks and a hole: only the right order gets the spare one down.
  { id: 99, place: 'bay', role: 'peak', dots: 3,
    rows: ['br.b', 'r...', 'br.b', 'b.bb'],
    floor: ['..#.', '....', '..#.', '.o..'],
    plan: [{ a: 3, b: 7 }, { a: 4, b: 5 }, { a: 0, b: 4 }],
  },

  // The big splash: a wide floe with bitten corners and a hole, where one more has to go through.
  { id: 100, place: 'bay', role: 'feast', dots: 1,
    rows: ['.gg.g.', '.bb..b', '.rbrr.'],
    floor: ['x....x', '....o.', 'x....x'],
    plan: [{ a: 3, b: 4 }, { a: 8, b: 14 }],
  },
];
