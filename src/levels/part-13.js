/**
 * @file Part 13, levels 121 to 130: the northern lights, with the rainbow hat, front and back, the sea
 * elephant and the hole. Each level has a shape or a joke of its own, and the comment above it
 * says what is special. The hats were dealt by the level tools of `npm run levels around`.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A compass for the four winds: the floe tips to the front twice and then to the back.
  { id: 121, place: 'aurora', role: 'show', dots: 1,
    rows: ['..r..', '.gry.', 'gr.gy', '..y..'],
    four: true,
    plan: [{ a: 11, b: 12 }, { a: 13, b: 18 }, { a: 17, b: 18 }],
  },

  // A lantern on a foot of snow with the sea elephant beside the flame, which never lets its side up.
  { id: 122, place: 'aurora', role: 'use', dots: 1,
    rows: ['.yrr.', '.yrr.', 'r...y', '..rE.', 'y.y.y'],
    floor: ['.....', '.....', '.....', '.....', '.~.~.'],
    plan: [{ a: 12, b: 17 }, { a: 13, b: 14 }, { a: 21, b: 22 }],
  },

  // A gate between two towers of ice, with the rainbow hat at the top of the arch.
  { id: 123, place: 'aurora', role: 'twist', dots: 2,
    rows: ['y.*.y', 'ry.yr', 'y...y', '.....'],
    floor: ['.#.#.', '.....', '.....', '.....'],
    plan: [{ a: 5, b: 6 }, { a: 8, b: 9 }, { a: 2, b: 7 }],
  },

  // A butterfly round a hole with two frozen friends: one too many, so somebody goes through first.
  { id: 124, place: 'aurora', role: 'choice', dots: 2,
    rows: ['.b.B.', 'bggbg', '.b.g.', 'Bg.gg', '.....'],
    floor: ['.....', '.....', '..o..', '.....', '.....'],
    plan: [{ a: 16, b: 17 }, { a: 8, b: 9 }, { a: 14, b: 19 }],
  },

  // A bird with open wings over a patch of snow: a rest with a chain.
  { id: 125, place: 'aurora', role: 'breather', dots: 1,
    rows: ['r.br.', '.r.g.', '..b.g', '..b.*'],
    floor: ['.....', '..~..', '.....', '.....'],
    plan: [{ a: 2, b: 7 }, { a: 2, b: 7 }],
  },

  // A spiral that unwinds: four slides to the front, and one to the back.
  { id: 126, place: 'aurora', role: 'think', dots: 2,
    rows: ['gr*yg', '....g', '.gy.r', '....g', 'bbgry'],
    four: true,
    plan: [{ a: 14, b: 19 }, { a: 17, b: 22 }, { a: 17, b: 22 }, { a: 18, b: 23 }, { a: 21, b: 22 }],
  },

  // A pinwheel round a hole: the floe tips to the left, the back and the front, and one goes through the
  // middle.
  { id: 127, place: 'aurora', role: 'think', dots: 2,
    rows: ['yb.yb', '...gy', 'bg.gb', 'gy...', 'yg.gy'],
    floor: ['.....', '.....', '..o..', '.....', '.....'],
    four: true,
    plan: [{ a: 18, b: 23 }, { a: 15, b: 16 }, { a: 5, b: 10 }, { a: 1, b: 6 }, { a: 2, b: 3 }],
  },

  // A sailing boat: Pip holds it level, crosses over, and holds again.
  { id: 128, place: 'aurora', role: 'think', dots: 2,
    rows: ['.r.', 'r*b', '..r', '.gb', '.gb'],
    floor: ['..x', '...', '...', '...', 'x..'],
    pip: 'left',
    plan: [{ a: 4, b: 7, pip: 'left' }, { a: 5, b: 8, pip: 'right' }, { a: 1, b: 4 }],
  },

  // Two shores across the water with the sea elephant asleep on one: three big jumps, and it never lets its side up.
  { id: 129, place: 'aurora', role: 'peak', dots: 3,
    rows: ['b..Er', 'gb.b*', 'bg.gb', '.r.b.'],
    plan: [{ a: 13, b: 14 }, { a: 7, b: 8 }, { a: 14, b: 19 }],
  },

  // An ice palace with a frozen guard: a feast of chains.
  { id: 130, place: 'aurora', role: 'feast', dots: 1,
    rows: ['r.r.r', 'ybbyr', 'b*ryy', 'Y...r', 'y.y.y'],
    plan: [{ a: 5, b: 10 }, { a: 11, b: 12 }],
  },
];
