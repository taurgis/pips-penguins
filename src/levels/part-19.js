/**
 * @file Part 19, levels 181 to 190: the penguin party goes on, with two ideas at a time and three
 * in the feast (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment
 * above it says what is special. The hats were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Fireworks: a burst of friends, and the floe tips to the front, the right and the back.
  { id: 181, place: 'party', role: 'show', dots: 1,
    rows: ['r...y', 'ry.*b', '..br.', '.r.y.', 'r...r'],
    four: true,
    plan: [{ a: 7, b: 12 }, { a: 18, b: 23 }],
  },

  // A sledge with a basket of fish on board and fresh snow by its runners.
  { id: 182, place: 'party', role: 'use', dots: 1,
    rows: ['r....', 'rrgF.', 'gygyy', '.....'],
    floor: ['.~...', '.....', '.....', '...~.'],
    goal: 'right',
    plan: [{ a: 11, b: 12 }, { a: 7, b: 12 }, { a: 1, b: 6 }],
  },

  // A tall lantern, with a hole inside it and a block of ice for its flame.
  { id: 183, place: 'party', role: 'twist', dots: 2,
    rows: ['rggr', 'g..g', 'r..g', 'g..r', '....'],
    floor: ['....', '.o..', '..#.', '....', '....'],
    plan: [{ a: 0, b: 4 }, { a: 14, b: 15 }, { a: 0, b: 4 }],
  },

  // A seesaw with the heavy guest on one end: Pip has to choose the other.
  { id: 184, place: 'party', role: 'choice', dots: 2,
    rows: ['rEr.rr', '..rg..', '.g.r..', 'r.r.rg'],
    pip: 'right',
    plan: [{ a: 15, b: 21, pip: 'left' }, { a: 12, b: 13 }, { a: 12, b: 18 }],
  },

  // An ice lolly: one swap, and it comes apart front, back and front.
  { id: 185, place: 'party', role: 'breather', dots: 1,
    rows: ['.y.', 'Bby', 'ryr', '.b.', '.R.'],
    four: true,
    plan: [{ a: 4, b: 5 }],
  },

  // Two balloons on their strings, with the hat for everybody in one of them.
  { id: 186, place: 'party', role: 'think', dots: 2,
    rows: ['.r..y.', 'bybbyr', '.r*yr.', '.yr.r.'],
    floes: 2,
    plan: [{ a: 6, b: 7 }, { a: 12, b: 13 }, { a: 2, b: 8 }],
  },

  // The conga line winds round the hole, past a drift of snow.
  { id: 187, place: 'party', role: 'think', dots: 2,
    rows: ['ybb..', 'y.yby', 'b...y', 'bbyb.'],
    floor: ['.....', '.~...', '.o...', '.....'],
    plan: [{ a: 17, b: 18 }, { a: 3, b: 8 }, { a: 0, b: 5 }],
  },

  // A picnic round the fish basket, and Pip moves to the other side and back.
  { id: 188, place: 'party', role: 'think', dots: 2,
    rows: ['.gb..', 'ygFgg', 'y..bg', '.byg.'],
    pip: 'left',
    goal: 'left',
    plan: [{ a: 13, b: 14, pip: 'left' }, { a: 15, b: 16, pip: 'right' }, { a: 4, b: 9, pip: 'right' }, { a: 2, b: 7, pip: 'left' }],
  },

  // The sea elephant under a party hat made of friends, with the hat for everybody as its badge.
  { id: 189, place: 'party', role: 'peak', dots: 3,
    rows: ['..b..', '.b*r.', 'r.Ebr', 'brrbb'],
    plan: [{ a: 9, b: 14 }, { a: 10, b: 15 }, { a: 12, b: 17 }],
  },

  // A garland with one frozen friend in it, and Pip who goes from one end to the other and back.
  { id: 190, place: 'party', role: 'feast', dots: 1,
    rows: ['r.y.r', 'ybyrb', '.b.G.', 'bggbb'],
    floor: ['.~...', '.....', '.....', '.....'],
    pip: 'left',
    plan: [{ a: 15, b: 16, pip: 'right' }, { a: 3, b: 8 }, { a: 13, b: 18 }, { a: 1, b: 2, pip: 'left' }],
  },
];
