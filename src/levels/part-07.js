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

  // A big cup: two jumps to the back, then to the left and to the right.
  { id: 62, place: 'crystal', role: 'use', dots: 1,
    rows: ['.gb..', 'r.bg.', '.r...', '.gg.g', 'grb..'],
    four: true,
    plan: [{ a: 15, b: 20 }, { a: 1, b: 2 }],
  },

  // A stalagmite with a cube on its side: the floe tips to the back, and then back and front in one go.
  { id: 63, place: 'crystal', role: 'twist', dots: 2,
    rows: ['..g..', '.rrR.', 'gb.bb', '.g...'],
    four: true,
    plan: [{ a: 11, b: 12 }, { a: 1, b: 6 }],
  },

  // A window with one friend looking in from outside: back, back and then front.
  { id: 64, place: 'crystal', role: 'choice', dots: 2,
    rows: ['ygg.', 'y.y.', 'gyy.', '...y', '....'],
    four: true,
    plan: [{ a: 4, b: 8 }, { a: 0, b: 4 }, { a: 0, b: 1 }],
  },

  // Waves in the grotto: a rest in which the floe rocks sideways, to the front and to the back.
  { id: 65, place: 'crystal', role: 'breather', dots: 1,
    rows: ['gr.gg', '..y..', 'ry.rr', '..y..', '..rr.'],
    four: true,
    plan: [{ a: 11, b: 12 }, { a: 1, b: 2 }, { a: 21, b: 22 }],
  },

  // A well with two frozen friends on its walls: one melts, and then the other.
  { id: 66, place: 'crystal', role: 'think', dots: 2,
    rows: ['rgrrg', 'gR.Rr', 'r....', 'rr...'],
    four: true,
    plan: [{ a: 4, b: 9 }, { a: 0, b: 5 }, { a: 2, b: 3 }],
  },

  // A pond with a heap of snow in it: it stops whoever slides to it.
  { id: 67, place: 'crystal', role: 'think', dots: 2,
    rows: ['.y.g', '.b.g', 'b.yb', '.gg.', '.ygg'],
    floor: ['x...', '..~.', '....', '....', '....'],
    four: true,
    plan: [{ a: 13, b: 17 }, { a: 5, b: 6 }, { a: 10, b: 11 }, { a: 1, b: 2 }],
  },

  // A ring of friends with Pip beside it: he walks over and back between the jumps.
  { id: 68, place: 'crystal', role: 'think', dots: 2,
    rows: ['.byy.', 'bg.gg', 'rr.yr', '.b...'],
    four: true,
    pip: 'right',
    plan: [{ a: 6, b: 7, pip: 'left' }, { a: 12, b: 13, pip: 'right' }, { a: 10, b: 15 }],
  },

  // A spiral with a frozen friend in its middle, who thaws at the very first jump.
  { id: 69, place: 'crystal', role: 'peak', dots: 3,
    rows: ['rggbg', '....b', 'rbR.r', 'b...r', 'rbb..'],
    four: true,
    plan: [{ a: 15, b: 16 }, { a: 3, b: 4 }, { a: 8, b: 9 }],
  },

  // A star with two cubes at its heart: the feast, tipping to the front and sideways.
  { id: 70, place: 'crystal', role: 'feast', dots: 1,
    rows: ['.bgg.', '.ryy.', 'gyRrg', '.gRb.', 'rr.gb'],
    four: true,
    plan: [{ a: 6, b: 11 }, { a: 23, b: 24 }],
  },
];
