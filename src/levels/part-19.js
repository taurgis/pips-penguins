/**
 * @file Part 19, levels 181 to 190: the penguin party goes on, with two ideas at a time and three
 * in the feast (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment
 * above it says what is special. The hats were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Fireworks: a burst of friends, and the floe tips to the front and then to the back.
  { id: 181, place: 'party', role: 'show', dots: 1,
    rows: ['y...g', 'yg.*g', '..yy.', '.g.g.', 'y...y'],
    four: true,
    plan: [{ a: 6, b: 7 }, { a: 18, b: 23 }, { a: 21, b: 22 }],
  },

  // A sledge with a basket of fish on board and fresh snow by its runners.
  { id: 182, place: 'party', role: 'use', dots: 1,
    rows: ['...r.', '.y.br', 'y.Frb', 'y.b..'],
    floor: ['...~.', '.....', '.....', '...~.'],
    goal: 'left',
    plan: [{ a: 5, b: 6 }, { a: 8, b: 9 }, { a: 18, b: 19 }],
  },

  // A tall lantern, with a hole inside it and a block of ice for its flame.
  { id: 183, place: 'party', role: 'twist', dots: 2,
    rows: ['bbyb', 'y..y', 'b..b', 'b..y', '....'],
    floor: ['....', '.o..', '..#.', '....', '....'],
    plan: [{ a: 2, b: 3 }, { a: 11, b: 15 }, { a: 9, b: 13 }],
  },

  // A seesaw with the heavy guest on one end: Pip walks over first.
  { id: 184, place: 'party', role: 'choice', dots: 2,
    rows: ['yEy.yy', '..bb..', '.b.y..', 'r.r.yr'],
    pip: 'right',
    plan: [{ a: 7, b: 13, pip: 'left' }, { a: 20, b: 21, pip: 'left' }, { a: 0, b: 6 }],
  },

  // A flag on its pole: one swap, and it comes apart to the left, to the back and to the front.
  { id: 185, place: 'party', role: 'breather', dots: 1,
    rows: ['b...', 'ggbb', 'G.gg', 'g...'],
    floor: ['....', '....', '....', '...x'],
    four: true,
    plan: [{ a: 5, b: 9 }],
  },

  // Two balloons on their strings, with the hat for everybody in one of them.
  { id: 186, place: 'party', role: 'think', dots: 2,
    rows: ['brr..b', 'rbr.b.', 'b...bb', 'r.r*.b'],
    floes: 2,
    plan: [{ a: 5, b: 11 }, { a: 6, b: 7 }, { a: 13, b: 19 }, { a: 14, b: 20 }],
  },

  // The conga line winds round the hole, past a drift of snow.
  { id: 187, place: 'party', role: 'think', dots: 2,
    rows: ['gbb..', 'g.rgb', 'r...b', 'brbb.'],
    floor: ['.....', '.~...', '.o...', '.....'],
    plan: [{ a: 15, b: 16 }, { a: 3, b: 8 }, { a: 5, b: 6 }, { a: 0, b: 5 }],
  },

  // A picnic round the fish basket, and Pip moves to the other side and back.
  { id: 188, place: 'party', role: 'think', dots: 2,
    rows: ['.yg..', 'ryFgb', 'r..gb', '.ryb.'],
    pip: 'left',
    goal: 'left',
    plan: [{ a: 2, b: 3, pip: 'right' }, { a: 18, b: 19, pip: 'left' }, { a: 10, b: 15, pip: 'left' }],
  },

  // The sea elephant under a party hat made of friends, with the hat for everybody as its badge.
  { id: 189, place: 'party', role: 'peak', dots: 3,
    rows: ['yy..ry', 'rErr.r', '*..y.y', 'yryy..'],
    floor: ['......', '......', '......', '.....x'],
    plan: [{ a: 10, b: 11 }, { a: 2, b: 3 }, { a: 18, b: 19 }, { a: 12, b: 18 }],
  },

  // A garland with one frozen friend in it: Pip walks over first, and the friend thaws at the first jump.
  { id: 190, place: 'party', role: 'feast', dots: 1,
    rows: ['g.g.g', 'bgybb', '.G.y.', 'rgyrr'],
    floor: ['.~...', '.....', '.....', '.....'],
    pip: 'left',
    plan: [{ a: 12, b: 13, pip: 'right' }, { a: 1, b: 2 }],
  },
];
