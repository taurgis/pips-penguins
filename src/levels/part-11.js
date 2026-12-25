/**
 * @file Part 11, levels 101 to 110: the whale bay, where the sea elephant meets Pip and the hole
 * meets the ideas before it (docs/level-plan.md). Each level has a shape or a joke of its own, and
 * the comment above it says what is special. The hats were dealt by `npm run levels around` on
 * drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A cup of penguins with the sleeper at its foot: one slide its way, then six dive and its weight keeps
  // that side down.
  { id: 101, place: 'bay', role: 'show', dots: 1,
    rows: ['b...g', 'g...b', 'ggbgg', '.E...'],
    plan: [{ a: 11, b: 12 }, { a: 0, b: 1 }],
  },

  // A little floe with frozen friends and a hole: the first jump melts one and sends one down.
  { id: 102, place: 'bay', role: 'use', dots: 1,
    rows: ['..g.yG', 'g...gg', '..gG.g', '.gygy.'],
    floor: ['......', '..o...', '......', '......'],
    plan: [{ a: 14, b: 20 }, { a: 3, b: 4 }, { a: 5, b: 11 }],
  },

  // An S of penguins: the first slide drops one down the hole at the front, and after it the sleeper keeps
  // its side down.
  { id: 103, place: 'bay', role: 'twist', dots: 2,
    rows: ['.....', 'b.Er.', 'y.b.r', 'b.y.r', '.y..b'],
    floor: ['.....', '.....', '.....', '.....', '..o..'],
    plan: [{ a: 8, b: 9 }, { a: 10, b: 11 }],
  },

  // Snow and a hole at the back: the first slide drops one down and catches another in the snow.
  { id: 104, place: 'bay', role: 'choice', dots: 2,
    rows: ['gg.r', '..gg', 'gr..', 'gr..', 'r...'],
    floor: ['..o.', '.~..', '....', '.~..', '....'],
    plan: [{ a: 1, b: 5 }, { a: 0, b: 4 }, { a: 12, b: 13 }],
  },

  // A rest with Pip: he holds at the first jump, and the second sets off another.
  { id: 105, place: 'bay', role: 'breather', dots: 1,
    rows: ['.y..', '.gy.', '.ybg', '.gb.', '.b..'],
    pip: 'left',
    plan: [{ a: 5, b: 6, pip: 'left' }, { a: 17, b: 18, pip: 'right' }],
  },

  // Front and back with a hole at the back: the floe tips to both sides, and the last slide, to the back, goes down
  // it.
  { id: 106, place: 'bay', role: 'think', dots: 2,
    rows: ['...', 'ygg', 'y.r', 'rrg', 'yg.'],
    floor: ['.o.', '...', '...', '...', '...'],
    four: true,
    plan: [{ a: 8, b: 11 }, { a: 9, b: 12 }, { a: 11, b: 14 }],
  },

  // The sleeper in the back corner: the first slide ends in the snow, and at last its weight takes its side
  // down.
  { id: 107, place: 'bay', role: 'think', dots: 2,
    rows: ['.bbyE', 'bg.yg', 'g...y'],
    floor: ['.....', '.....', '..~..'],
    plan: [{ a: 0, b: 5 }, { a: 13, b: 14 }, { a: 7, b: 12 }],
  },

  // Two ice blocks and a hole: the first slide sends the spare one down.
  { id: 108, place: 'bay', role: 'think', dots: 2,
    rows: ['....y', 'y.yyb', '..b.y', 'y.b..', 'by.yy'],
    floor: ['...#.', '.....', '...o.', '.....', '.....'],
    plan: [{ a: 5, b: 6 }, { a: 9, b: 14 }, { a: 14, b: 19 }],
  },

  // Pip walks over and holds, walks back, and after that the floe goes down on the right every time.
  { id: 109, place: 'bay', role: 'peak', dots: 3,
    rows: ['.byEy', 'rby..', 'y.bgy', '..yrg', 'gr...'],
    pip: 'right',
    plan: [{ a: 11, b: 12, pip: 'left' }, { a: 12, b: 17, pip: 'right' }, { a: 18, b: 19 }, { a: 9, b: 14, pip: 'right' }],
  },

  // A wide grin round a hole and the sleeper: the first jump sends one down and sets off another, and then
  // the floe stays down on the right.
  { id: 110, place: 'bay', role: 'feast', dots: 1,
    rows: ['rb.rb', 'b...r', 'gb.gg', 'b.E.b', 'gg.gb'],
    floor: ['.....', '.....', '.....', '.o...', '.....'],
    plan: [{ a: 5, b: 6 }, { a: 4, b: 9 }, { a: 9, b: 14 }],
  },
];
