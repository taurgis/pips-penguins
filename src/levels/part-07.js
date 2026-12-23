/**
 * @file Part 7, levels 61 to 70: the ice grotto where the floe also tips to the front and to the back,
 * later with frozen penguins, fresh snow and once Pip (docs/level-plan.md). Each level has a shape or
 * a joke of its own, and the comment above it says what is special. The hats were dealt by
 * `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A beak: the first jump is from the back row, so everybody slides to the front, and then back.
  { id: 61, place: 'crystal', role: 'show', dots: 1,
    rows: ['.yby.', '..y..', '.g.g.', '.bgb.'],
    four: true,
    plan: [{ a: 2, b: 7 }, { a: 12, b: 17 }],
    lesson: { idea: 'four' },
  },

  // A big cup: to the back, to the front, and at last sideways too.
  { id: 62, place: 'crystal', role: 'use', dots: 1,
    rows: ['b...r', 'g...r', 'rb.bg', '.rr..', '.gr..'],
    four: true,
    plan: [{ a: 10, b: 15 }, { a: 2, b: 3 }, { a: 23, b: 24 }],
  },

  // A stalagmite with a cube on its side: the floe tips back, and then to the front and back in one go.
  { id: 63, place: 'crystal', role: 'twist', dots: 2,
    rows: ['..g..', '.rrR.', 'gb.bb', '.g...'],
    four: true,
    plan: [{ a: 11, b: 12 }, { a: 1, b: 6 }],
  },

  // A window with one friend looking in from outside: front, back and front again.
  { id: 64, place: 'crystal', role: 'choice', dots: 2,
    rows: ['ggy.', 'r.g.', 'yrr.', '...y', '....'],
    four: true,
    plan: [{ a: 2, b: 6 }, { a: 12, b: 16 }, { a: 0, b: 1 }],
  },

  // Waves in the grotto: a rest in which the floe rocks to two sides at once.
  { id: 65, place: 'crystal', role: 'breather', dots: 1,
    rows: ['rr.gy', '..r..', 'yb.gy', '..b..', '..bg.'],
    four: true,
    plan: [{ a: 2, b: 7 }, { a: 15, b: 20 }, { a: 2, b: 3 }],
  },

  // A well with two frozen friends on its walls: one melts, and then the other.
  { id: 66, place: 'crystal', role: 'think', dots: 2,
    rows: ['byryy', 'bR.Ry', 'y....', 'by...'],
    four: true,
    plan: [{ a: 1, b: 2 }, { a: 10, b: 15 }, { a: 18, b: 19 }],
  },

  // A pond with a heap of snow in it: it stops whoever slides to it.
  { id: 67, place: 'crystal', role: 'think', dots: 2,
    rows: ['.ggy.', 'gy.gy', 'y..g.', '.ygy.'],
    floor: ['.....', '.....', '.~...', '.....'],
    four: true,
    plan: [{ a: 17, b: 18 }, { a: 5, b: 10 }, { a: 10, b: 11 }],
  },

  // A ring of friends with Pip beside it: after the first jump he has to move over.
  { id: 68, place: 'crystal', role: 'think', dots: 2,
    rows: ['.bby.', 'yy.by', 'yr.rr', '.y...'],
    four: true,
    pip: 'left',
    plan: [{ a: 3, b: 8 }, { a: 5, b: 6, pip: 'right' }, { a: 12, b: 17 }],
  },

  // A spiral with a frozen friend in its middle, who only thaws at the very last swap.
  { id: 69, place: 'crystal', role: 'peak', dots: 3,
    rows: ['yyrrg', '....g', 'rrR.y', 'y...g', 'ryy..'],
    four: true,
    plan: [{ a: 14, b: 19 }, { a: 15, b: 20 }, { a: 1, b: 6 }, { a: 10, b: 11 }],
  },

  // A star with two cubes at its heart: the feast, tipping to the front, the back and sideways.
  { id: 70, place: 'crystal', role: 'feast', dots: 1,
    rows: ['.ybg.', '.yyg.', 'yrRry', '.bRr.', 'yr.gb'],
    four: true,
    plan: [{ a: 5, b: 10 }, { a: 16, b: 21 }, { a: 2, b: 3 }, { a: 22, b: 23 }],
  },
];
