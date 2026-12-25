/**
 * @file Part 14, levels 131 to 140: the northern lights, and the fish basket is new (with snow, frozen,
 * Pip and the rainbow hat). Each level has a shape or a joke of its own, and the comment above it
 * says what is special. The hats were dealt by the level tools of `npm run levels around`.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A little pond with the fish basket at the back: it slides with the first jump and comes back with the
  // next.
  { id: 131, place: 'aurora', role: 'show', dots: 1,
    rows: ['gF...', '..rrg', '.r.g.'],
    floor: ['.....', '.....', '....x'],
    goal: 'left',
    plan: [{ a: 6, b: 11 }, { a: 8, b: 9 }],
    lesson: { idea: 'basket' },
  },

  // A fir tree with the fish basket hung in its top for a star.
  { id: 132, place: 'aurora', role: 'use', dots: 1,
    rows: ['..rF.', '.y.y.', '.yry.', 'y.r.y'],
    goal: 'right',
    plan: [{ a: 2, b: 7 }, { a: 18, b: 19 }],
  },

  // A shoal of penguins with the basket at its head.
  { id: 133, place: 'aurora', role: 'twist', dots: 2,
    rows: ['....bF', 'yybyrr', '..r.bb', '..b..b'],
    goal: 'left',
    plan: [{ a: 8, b: 9 }, { a: 4, b: 10 }, { a: 10, b: 11 }],
  },

  // A sledge with fresh snow under both runners, and the fish on board.
  { id: 134, place: 'aurora', role: 'choice', dots: 2,
    rows: ['.....', 'grygg', '.rFy.', 'rg.gg', '..y..'],
    floor: ['x...x', '.....', '.....', '~...~', '.....'],
    goal: 'left',
    plan: [{ a: 16, b: 17 }, { a: 5, b: 6 }, { a: 6, b: 7 }, { a: 19, b: 24 }],
  },

  // The larder: the fish in the corner by the door, with a frozen friend on the shelf.
  { id: 135, place: 'aurora', role: 'breather', dots: 1,
    rows: ['y.y..', 'y.ggy', '.yggY', 'g...g', 'F....'],
    goal: 'left',
    plan: [{ a: 10, b: 11 }],
  },

  // A market stall with the fish under its roof: Pip walks over and back.
  { id: 136, place: 'aurora', role: 'think', dots: 2,
    rows: ['.grr.', '.yFg.', 'yrygg', 'g...g'],
    pip: 'right',
    goal: 'right',
    plan: [{ a: 8, b: 9, pip: 'right' }, { a: 6, b: 11, pip: 'left' }, { a: 0, b: 5, pip: 'right' }],
  },

  // A fishing boat with its sail up, and the catch has to end up on the left.
  { id: 137, place: 'aurora', role: 'think', dots: 2,
    rows: ['F.r', 'r.r', 'rb.', 'brr', 'b..'],
    goal: 'left',
    plan: [{ a: 9, b: 10 }, { a: 10, b: 11 }, { a: 8, b: 11 }],
  },

  // A round table with the fish and the rainbow hat as guests of honour.
  { id: 138, place: 'aurora', role: 'think', dots: 2,
    rows: ['..r.', 'rr..', '.rb.', 'r.*r', '.bF.'],
    floor: ['....', '....', '....', '....', 'x..x'],
    goal: 'left',
    plan: [{ a: 8, b: 9 }, { a: 11, b: 15 }, { a: 13, b: 17 }],
  },

  // A queue at the fish stall: the first jump leaves the floe level, and then Pip walks over.
  { id: 139, place: 'aurora', role: 'peak', dots: 3,
    rows: ['...F.', 'ggygb', '.b.y.', 'brryr'],
    pip: 'left',
    goal: 'right',
    plan: [{ a: 18, b: 19 }, { a: 7, b: 8, pip: 'right' }, { a: 8, b: 9, pip: 'right' }],
  },

  // A fishing net with the basket caught in the middle: row after row for a feast.
  { id: 140, place: 'aurora', role: 'feast', dots: 1,
    rows: ['y.y.y', 'yryry', 'r.F.b', 'rrbbr', 'y.y.y'],
    goal: 'left',
    plan: [{ a: 5, b: 6 }, { a: 8, b: 9 }, { a: 14, b: 19 }],
  },
];
