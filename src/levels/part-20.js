/**
 * @file Part 20, levels 191 to 200: the biggest party, with everything in it (docs/level-plan.md).
 * Level 200 is the end of the journey: a crown of eighteen friends and a chain of four rows. Each
 * level has a shape or a joke of its own, and the comment above it says what is special. The hats
 * were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two party tents, one on each floe, with a block of ice in every corner of the doorway.
  { id: 191, place: 'party', role: 'show', dots: 1,
    rows: ['.y..y.', 'ryr.ry', 'y....y', '......'],
    floor: ['......', '......', '.#..#.', '......'],
    floes: 2,
    plan: [{ a: 4, b: 5 }, { a: 6, b: 7 }],
  },

  // A big S of friends, with the sleeping guest in its bend.
  { id: 192, place: 'party', role: 'use', dots: 1,
    rows: ['.bBb.', 'g.g.g', '.gEg.', '....b', 'bbg..'],
    plan: [{ a: 6, b: 11 }, { a: 19, b: 24 }],
  },

  // A snowflake: it falls apart to the front, to the back and to the left.
  { id: 193, place: 'party', role: 'twist', dots: 2,
    rows: ['b.b.b', '.byy.', 'yr.bb', '.y.y.', 'r.r.y'],
    floor: ['.~...', '.....', '..~..', '.....', '.....'],
    four: true,
    plan: [{ a: 1, b: 6 }, { a: 16, b: 21 }, { a: 22, b: 23 }],
  },

  // A party horn lying on its side, with the hat for everybody where it is blown.
  { id: 194, place: 'party', role: 'choice', dots: 2,
    rows: ['....bg', '.*.ggb', 'gg.bbg', '..bg..'],
    floor: ['......', '......', '..o...', '......'],
    plan: [{ a: 7, b: 8 }, { a: 1, b: 7 }, { a: 17, b: 23 }],
  },

  // A balloon on a string, with a block of ice inside it.
  { id: 195, place: 'party', role: 'breather', dots: 1,
    rows: ['.gyg.', 'gb.yg', '.gyb.', '..g..', '...b.'],
    floor: ['.....', '..#..', '.....', '.....', '.....'],
    pip: 'left',
    plan: [{ a: 5, b: 6, pip: 'right' }, { a: 14, b: 19, pip: 'left' }, { a: 5, b: 10 }],
  },

  // A kite with a tail, and the fish basket where its sticks cross.
  { id: 196, place: 'party', role: 'think', dots: 2,
    rows: ['..g..', '.gbr.', 'rbF*g', '.rby.', '.gygg'],
    goal: 'left',
    plan: [{ a: 21, b: 22 }, { a: 13, b: 14 }, { a: 5, b: 6 }],
  },

  // A whale with the sleeping guest aboard, and Pip to steer it.
  { id: 197, place: 'party', role: 'think', dots: 2,
    rows: ['byb..', '.bE..', 'rygrr', '.gyg.'],
    pip: 'left',
    plan: [{ a: 1, b: 6, pip: 'left' }, { a: 16, b: 17, pip: 'right' }, { a: 12, b: 17 }, { a: 11, b: 12 }],
  },

  // A butterfly with one wing on each floe.
  { id: 198, place: 'party', role: 'think', dots: 2,
    rows: ['y..g.y', '*g..ry', 'gyrrgg', '.g..y.'],
    floes: 2,
    plan: [{ a: 12, b: 13 }, { a: 10, b: 16 }, { a: 16, b: 17 }, { a: 17, b: 23 }],
  },

  // One friend all alone in the far corner, with the hole between it and the rest.
  { id: 199, place: 'party', role: 'peak', dots: 3,
    rows: ['r....', '...br', 'rryrb', 'ryyrb'],
    floor: ['.....', '..o..', '.....', '.....'],
    pip: 'right',
    plan: [{ a: 12, b: 13 }, { a: 13, b: 18 }, { a: 8, b: 9, pip: 'left' }, { a: 0, b: 5 }],
  },

  // The crown for the end of the journey: one row jumps, then another and another, until everybody swims.
  { id: 200, place: 'party', role: 'feast', dots: 1,
    rows: ['y.y.g', 'bb.yb', 'gg.ry', 'rryb*', '.b.b.'],
    floor: ['.....', '..~..', '.....', '.....', '.....'],
    four: true,
    plan: [{ a: 8, b: 9 }, { a: 17, b: 22 }, { a: 2, b: 3 }],
  },
];
