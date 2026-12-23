/**
 * @file Part 18, levels 171 to 180: the penguin party begins, with two ideas at a time
 * (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment above it says
 * what is special. The hats were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The steps up to the stage: Pip holds his side, and fresh snow catches who slides.
  { id: 171, place: 'party', role: 'show', dots: 1,
    rows: ['r....', 'gy...', 'yrg..', 'ygr..'],
    floor: ['.....', '...~.', '.....', '.....'],
    pip: 'right',
    plan: [{ a: 5, b: 6, pip: 'right' }, { a: 13, b: 14, pip: 'right' }, { a: 4, b: 9 }],
  },

  // A paper lantern of friends with a hole for its light; the frozen ones thaw as others jump.
  { id: 172, place: 'party', role: 'use', dots: 1,
    rows: ['..r..', '.ryr.', 'ry.rY', '..yR.'],
    floor: ['.....', '.....', '..o..', '.....'],
    plan: [{ a: 2, b: 3 }, { a: 15, b: 16 }],
  },

  // A hammock of friends, with the sea elephant already asleep at one end.
  { id: 173, place: 'party', role: 'twist', dots: 2,
    rows: ['b..Ey', 'rb.by', '.rry.', '.....'],
    floor: ['..~..', '.....', '.....', '.....'],
    plan: [{ a: 13, b: 14 }, { a: 5, b: 10 }, { a: 2, b: 7 }],
  },

  // A present with a block of ice in it and two loops of ribbon on top.
  { id: 174, place: 'party', role: 'choice', dots: 2,
    rows: ['.r.r.', 'gr.*b', 'rb.gr', 'g...b', '.....'],
    floor: ['.....', '.....', '..#..', '.....', '.....'],
    plan: [{ a: 13, b: 14 }, { a: 5, b: 6 }, { a: 13, b: 14 }],
  },

  // The snack basket: one swap, and three rows jump one after the other.
  { id: 175, place: 'party', role: 'breather', dots: 1,
    rows: ['yy.Y', 'RFyy', 'ry..', '...r'],
    goal: 'right',
    plan: [{ a: 2, b: 6 }],
  },

  // A ring of dancers round the sleeping guest: the floe tips to the front, the right and the back.
  { id: 176, place: 'party', role: 'think', dots: 2,
    rows: ['.y.b.', 'rryrr', 'r.E.g', 'ygbgb', '..r..'],
    four: true,
    plan: [{ a: 6, b: 7 }, { a: 20, b: 21 }, { a: 19, b: 24 }, { a: 6, b: 7 }],
  },

  // A fishing line that runs down past the hole to the basket in its middle.
  { id: 177, place: 'party', role: 'think', dots: 2,
    rows: ['yb..', 'y.b.', 'byFg', '..gb', '...g'],
    floor: ['....', '.o..', '....', '....', '....'],
    goal: 'right',
    plan: [{ a: 8, b: 9 }, { a: 14, b: 15 }, { a: 0, b: 4 }],
  },

  // Two streamers on two floes, which lean one at a time, together and apart.
  { id: 178, place: 'party', role: 'think', dots: 2,
    rows: ['ryyb..', '.rb.yr', '..rb.r', '..yyry'],
    floes: 2,
    pip: 'right',
    plan: [{ a: 8, b: 9 }, { a: 22, b: 23, pip: 'left' }, { a: 3, b: 9 }],
  },

  // A crown with a rainbow jewel: Pip has to change sides for the last point.
  { id: 179, place: 'party', role: 'peak', dots: 3,
    rows: ['y.r.y', 'y*.rb', 'by.ry', '..b..'],
    pip: 'right',
    plan: [{ a: 2, b: 3, pip: 'right' }, { a: 0, b: 1, pip: 'right' }, { a: 8, b: 9, pip: 'left' }],
  },

  // A birthday cake with two candles of penguins and a block of ice for the cherry.
  { id: 180, place: 'party', role: 'feast', dots: 1,
    rows: ['.r.y.', '.g.g.', 'gy.gy', 'gyryg', 'brbyb'],
    floor: ['.....', '.....', '..#..', '.....', '.....'],
    four: true,
    plan: [{ a: 13, b: 14 }, { a: 20, b: 21 }, { a: 0, b: 1 }, { a: 14, b: 19 }],
  },
];
