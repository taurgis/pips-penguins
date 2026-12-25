/**
 * @file Part 18, levels 171 to 180: the penguin party begins, with two ideas at a time
 * (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment above it says
 * what is special. The hats were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The steps up to the stage: fresh snow catches who slides, and then Pip holds his side.
  { id: 171, place: 'party', role: 'show', dots: 1,
    rows: ['....', '.rb.', 'b.r.', '.br.'],
    floor: ['x...', '~...', '....', '.~.x'],
    pip: 'left',
    plan: [{ a: 5, b: 6, pip: 'left' }, { a: 12, b: 13 }],
  },

  // A paper lantern of friends with a hole for its light; the frozen ones thaw as others jump.
  { id: 172, place: 'party', role: 'use', dots: 1,
    rows: ['..r..', '.ryr.', 'ry.rY', '..yR.'],
    floor: ['.....', '.....', '..o..', '.....'],
    plan: [{ a: 2, b: 3 }, { a: 15, b: 16 }],
  },

  // A hammock of friends, with the sea elephant already asleep at one end.
  { id: 173, place: 'party', role: 'twist', dots: 2,
    rows: ['r..y.', 'y.rgy', 'gyr..', 'yg..y', '..E..'],
    floor: ['....~', '.....', '...~.', '.....', 'x...x'],
    plan: [{ a: 10, b: 11 }, { a: 7, b: 8 }, { a: 14, b: 19 }],
  },

  // A present with a block of ice at its corner and two loops of ribbon on top.
  { id: 174, place: 'party', role: 'choice', dots: 2,
    rows: ['.b..', '...b', '.*r.', 'yr.b', 'y.r.'],
    floor: ['....', '....', '....', '....', '...#'],
    plan: [{ a: 8, b: 9 }, { a: 10, b: 11 }, { a: 11, b: 15 }],
  },

  // The snack basket: one swap, and three rows jump one after the other.
  { id: 175, place: 'party', role: 'breather', dots: 1,
    rows: ['g.bbF', 'gb..b', 'G..bb', '.g.gg', '.....'],
    floor: ['.....', '.....', '.....', '.....', 'x...x'],
    goal: 'right',
    plan: [{ a: 8, b: 9 }],
  },

  // A ring of dancers round the sleeping guest: the floe goes down at the front twice, and then the sleeper takes
  // it to the left.
  { id: 176, place: 'party', role: 'think', dots: 2,
    rows: ['.y.y.', 'rbyrr', 'y.E.y', 'rrybr', '..b..'],
    four: true,
    plan: [{ a: 2, b: 7 }, { a: 18, b: 19 }, { a: 16, b: 21 }, { a: 15, b: 16 }],
  },

  // A fishing line that runs down past the hole to the basket in its middle.
  { id: 177, place: 'party', role: 'think', dots: 2,
    rows: ['yb..', 'y.b.', 'byFg', '..gb', '...g'],
    floor: ['....', '.o..', '....', '....', '....'],
    goal: 'right',
    plan: [{ a: 14, b: 15 }, { a: 8, b: 9 }, { a: 0, b: 4 }],
  },

  // Two streamers on two floes, which lean one at a time, together and apart.
  { id: 178, place: 'party', role: 'think', dots: 2,
    rows: ['ygyg..', '.gb.bb', '..bg.b', '..ybgg'],
    floes: 2,
    pip: 'left',
    plan: [{ a: 8, b: 9, pip: 'left' }, { a: 15, b: 21, pip: 'right' }, { a: 2, b: 8, pip: 'right' }, { a: 14, b: 20 }],
  },

  // A crown with a rainbow jewel: Pip has to change sides before the first jump.
  { id: 179, place: 'party', role: 'peak', dots: 3,
    rows: ['b.g.b', 'r*.br', 'gb.br', '..g..'],
    pip: 'right',
    plan: [{ a: 0, b: 1, pip: 'left' }, { a: 3, b: 4, pip: 'left' }, { a: 0, b: 5, pip: 'left' }],
  },

  // A birthday cake with two candles of penguins and a block of ice for the cherry.
  { id: 180, place: 'party', role: 'feast', dots: 1,
    rows: ['.y.b.', '.r.y.', 'by.yb', 'bygby', 'gbrrg'],
    floor: ['.....', '.....', '..#..', '.....', '.....'],
    four: true,
    plan: [{ a: 1, b: 6 }, { a: 16, b: 21 }, { a: 20, b: 21 }, { a: 23, b: 24 }, { a: 19, b: 24 }],
  },
];
