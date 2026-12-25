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
    rows: ['g.b.b', '.gyy.', 'bb.ry', '.g.r.', 'r.b.b'],
    floor: ['.~...', '.....', '..~..', '.....', '.....'],
    four: true,
    plan: [{ a: 9, b: 14 }, { a: 10, b: 15 }, { a: 15, b: 20 }, { a: 12, b: 17 }],
  },

  // A party horn lying on its side, with the hat for everybody where it is blown.
  { id: 194, place: 'party', role: 'choice', dots: 2,
    rows: ['g.y..', '.*..y', 'b.gg.', 'y..gb', 'b.g.y'],
    floor: ['.o...', '.....', '.....', '.....', '.....'],
    plan: [{ a: 17, b: 18 }, { a: 10, b: 11 }, { a: 15, b: 16 }, { a: 5, b: 10 }],
  },

  // A balloon on a string, with a block of ice inside it.
  { id: 195, place: 'party', role: 'breather', dots: 1,
    rows: ['.gbg.', 'by.rg', '.byr.', '..y..', '...r.'],
    floor: ['.....', '..#..', '.....', '.....', '.....'],
    pip: 'left',
    plan: [{ a: 18, b: 23, pip: 'left' }, { a: 0, b: 1, pip: 'right' }, { a: 3, b: 8, pip: 'left' }],
  },

  // A little kite with a tail, and the fish basket at the end of it.
  { id: 196, place: 'party', role: 'think', dots: 2,
    rows: ['..b', '.bb', 'g.g', '*gb', '.bF'],
    floor: ['x..', '...', '...', '...', '...'],
    goal: 'right',
    plan: [{ a: 7, b: 10 }, { a: 8, b: 11 }, { a: 3, b: 6 }],
  },

  // A whale with the sleeping guest aboard, and Pip to steer it.
  { id: 197, place: 'party', role: 'think', dots: 2,
    rows: ['yrr..', '.gE..', 'grgyr', '.yrr.'],
    pip: 'left',
    plan: [{ a: 6, b: 11, pip: 'right' }, { a: 14, b: 19, pip: 'left' }, { a: 0, b: 5 }],
  },

  // A butterfly with one wing on each floe.
  { id: 198, place: 'party', role: 'think', dots: 2,
    rows: ['y..g.y', '*g..ry', 'gyrrgg', '.g..y.'],
    floes: 2,
    plan: [{ a: 12, b: 13 }, { a: 10, b: 16 }, { a: 16, b: 17 }, { a: 17, b: 23 }],
  },

  // One friend all alone in the far corner, with the hole between it and the rest.
  { id: 199, place: 'party', role: 'peak', dots: 3,
    rows: ['r....', '...gr', 'ryryr', 'rrygg'],
    floor: ['.....', '..o..', '.....', '.....'],
    pip: 'right',
    plan: [{ a: 11, b: 16, pip: 'left' }, { a: 13, b: 18, pip: 'left' }, { a: 18, b: 19, pip: 'left' }, { a: 0, b: 5 }],
  },

  // The crown for the end of the journey: one row jumps, then another and another, until everybody swims.
  { id: 200, place: 'party', role: 'feast', dots: 1,
    rows: ['ggr.', '.rry', 'gbb.', 'bryy', '..*r'],
    floor: ['....', '....', '....', '...~', '....'],
    four: true,
    plan: [{ a: 8, b: 12 }, { a: 13, b: 17 }],
  },
];
