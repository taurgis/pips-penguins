/**
 * @file Part 13, levels 121 to 130: the northern lights, with the rainbow hat, front and back, the sea
 * elephant and the hole. Each level has a shape or a joke of its own, and the comment above it
 * says what is special. The hats were dealt by the level tools of `npm run levels around`.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A compass for the four winds: the first swap tips the floe to the back and then to the front.
  { id: 121, place: 'aurora', role: 'show', dots: 1,
    rows: ['..b..', '.rbr.', 'rr.rr', '..b..'],
    four: true,
    plan: [{ a: 11, b: 12 }, { a: 17, b: 18 }],
  },

  // A lantern on a foot of snow with the sea elephant beside the flame, which never lets its side up.
  { id: 122, place: 'aurora', role: 'use', dots: 1,
    rows: ['.brb.', '.brb.', 'b...b', '..rE.', 'b.b.b'],
    floor: ['.....', '.....', '.....', '.....', '.~.~.'],
    plan: [{ a: 10, b: 11 }, { a: 13, b: 18 }, { a: 21, b: 22 }],
  },

  // A gate between two towers of ice, with the rainbow hat at the top of the arch.
  { id: 123, place: 'aurora', role: 'twist', dots: 2,
    rows: ['y.*.y', 'ry.yr', 'y...y', '.....'],
    floor: ['.#.#.', '.....', '.....', '.....'],
    plan: [{ a: 5, b: 6 }, { a: 8, b: 9 }, { a: 2, b: 7 }],
  },

  // A butterfly round a hole with two frozen friends: one too many, so somebody goes through first.
  { id: 124, place: 'aurora', role: 'choice', dots: 2,
    rows: ['.g.g.', 'grgrg', '.r.r.', 'gG.gG', '.....'],
    floor: ['.....', '.....', '..o..', '.....', '.....'],
    plan: [{ a: 3, b: 8 }, { a: 10, b: 11 }, { a: 14, b: 19 }],
  },

  // A bird with open wings over a patch of snow: a rest with a chain.
  { id: 125, place: 'aurora', role: 'breather', dots: 1,
    rows: ['.....', 'r...r', 'rr.rr', 'y.*.y'],
    floor: ['.....', '.....', '..~..', '.....'],
    plan: [{ a: 11, b: 12 }, { a: 7, b: 12 }],
  },

  // A spiral that unwinds to the front, the back and both sides.
  { id: 126, place: 'aurora', role: 'think', dots: 2,
    rows: ['ggrgg', '....g', '.gg.r', '....b', 'gb*rb'],
    four: true,
    plan: [{ a: 2, b: 3 }, { a: 15, b: 20 }, { a: 13, b: 14 }, { a: 0, b: 5 }],
  },

  // A pinwheel round a hole: the floe tips to the front and to both sides, and one goes through the middle.
  { id: 127, place: 'aurora', role: 'think', dots: 2,
    rows: ['rr.rr', '...bb', 'rb.br', 'br...', 'br.rb'],
    floor: ['.....', '.....', '..o..', '.....', '.....'],
    four: true,
    plan: [{ a: 1, b: 2 }, { a: 10, b: 11 }, { a: 18, b: 19 }, { a: 5, b: 10 }],
  },

  // A sailing boat: Pip holds it level, then crosses over for the last rows.
  { id: 128, place: 'aurora', role: 'think', dots: 2,
    rows: ['..r..', '..br.', '.y*gb', 'yggbr'],
    pip: 'right',
    plan: [{ a: 10, b: 15, pip: 'right' }, { a: 13, b: 14, pip: 'right' }, { a: 14, b: 19, pip: 'left' }],
  },

  // Two shores across the water with the sea elephant asleep on one: three big jumps, and it never lets its side up.
  { id: 129, place: 'aurora', role: 'peak', dots: 3,
    rows: ['g..Eg', 'gg.r*', 'rg.gr', '.r.r.'],
    plan: [{ a: 18, b: 19 }, { a: 0, b: 1 }, { a: 8, b: 9 }, { a: 18, b: 19 }],
  },

  // An ice palace with two frozen guards: a feast of chains.
  { id: 130, place: 'aurora', role: 'feast', dots: 1,
    rows: ['b.y.b', 'ygbBg', 'gb*Yg', 'y...y', 'g.y.g'],
    plan: [{ a: 19, b: 24 }, { a: 15, b: 20 }, { a: 8, b: 9 }, { a: 5, b: 6 }],
  },
];
