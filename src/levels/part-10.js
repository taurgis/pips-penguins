/**
 * @file Part 10, levels 91 to 100: the whale bay, with a hole in the ice (docs/level-plan.md). One
 * penguin has no two friends and has to leave through it. Each level has a shape or a joke of its
 * own, and the comment above it says what is special. The hats were dealt by
 * `npm run levels around` on drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A castle with a hole in its courtyard: the first jump sends a penguin straight down it, then
  // six dive at once.
  { id: 91, place: 'bay', role: 'show', dots: 1,
    rows: ['.....', 'b...g', 'ybygy', 'b.g.g', '.....'],
    floor: ['.....', '.....', '.....', '...o.', '.....'],
    plan: [{ a: 10, b: 11 }, { a: 13, b: 14 }],
    lesson: { idea: 'hole' },
  },

  // A fork with the hole in the far corner: a jump from the middle leaves the floe level, and the
  // next one sends a penguin round to the corner and down.
  { id: 92, place: 'bay', role: 'use', dots: 1,
    rows: ['..r..', '.yrg.', 'r.y.g', 'r.y.g'],
    floor: ['o....', '.....', '.....', '.....'],
    plan: [{ a: 6, b: 7 }, { a: 5, b: 6 }],
  },

  // A gate with a hole and two heaps of snow: the first slide sends one down the hole, and the
  // rest stay where the snow holds them.
  { id: 93, place: 'bay', role: 'twist', dots: 2,
    rows: ['..r.r', '..r.b', '..bbr'],
    floor: ['o..~.', '.~...', '.....'],
    plan: [{ a: 9, b: 14 }, { a: 3, b: 8 }],
  },

  // A tall floe with two ice blocks by the hole: the blocks stop the slide, so choose what goes first.
  { id: 94, place: 'bay', role: 'choice', dots: 2,
    rows: ['yryy', 'g...', 'r...', 'ggrg', '....'],
    floor: ['....', '.o..', '...#', '....', '...#'],
    plan: [{ a: 14, b: 15 }, { a: 0, b: 1 }, { a: 0, b: 4 }],
  },

  // A long low floe with two penguins in ice and the hole at its end: each jump melts one, and the
  // second sends a penguin down.
  { id: 95, place: 'bay', role: 'breather', dots: 1,
    rows: ['g.gy..', 'yGGgg.', '..yg..'],
    floor: ['.....o', '......', '......'],
    plan: [{ a: 2, b: 3 }, { a: 0, b: 1 }],
  },

  // A ladder of penguins above a hole: a jump from the middle, one that leans, and only then the
  // one that sends somebody down.
  { id: 96, place: 'bay', role: 'think', dots: 2,
    rows: ['byb', 'b.y', 'yyb', 'b.b', '...'],
    floor: ['...', '...', '...', '.o.', '...'],
    plan: [{ a: 4, b: 5 }, { a: 2, b: 5 }, { a: 6, b: 9 }],
  },

  // Front and back: the first jump tips to the front, the last one back, straight through the hole.
  { id: 97, place: 'bay', role: 'think', dots: 2,
    rows: ['yyr..', 'bbyr.', '.rrb.'],
    floor: ['...o.', '.....', '.....'],
    four: true,
    plan: [{ a: 2, b: 7 }, { a: 6, b: 11 }, { a: 12, b: 13 }],
  },

  // A shoal of herring between a hole and two heaps of snow: the snow catches some of them, the
  // hole takes one.
  { id: 98, place: 'bay', role: 'think', dots: 2,
    rows: ['.bb..y', 'bgygg.', '.yb...'],
    floor: ['...o~.', '.....~', '......'],
    plan: [{ a: 7, b: 8 }, { a: 6, b: 7 }, { a: 4, b: 5 }],
  },

  // A ring of sleepy penguins with bitten corners, two blocks and a hole: only the right order
  // gets the spare one down.
  { id: 99, place: 'bay', role: 'peak', dots: 3,
    rows: ['.yryy.', 'b....r', '.bbrb.', '......'],
    floor: ['x....x', '.o.#..', '.....#', 'x....x'],
    plan: [{ a: 1, b: 2 }, { a: 14, b: 15 }, { a: 10, b: 11 }],
  },

  // The big splash: a wide cross of friends, four of them go down the hole after one jump.
  { id: 100, place: 'bay', role: 'feast', dots: 1,
    rows: ['.gg.gy', '.yby.y', '..gyb.', '.g.ryb', '.br.rg'],
    floor: ['......', 'o.....', '......', '......', '......'],
    plan: [{ a: 21, b: 27 }, { a: 28, b: 29 }, { a: 5, b: 11 }],
  },
];
