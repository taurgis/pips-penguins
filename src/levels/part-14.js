/**
 * @file Part 14, levels 131 to 140: the northern lights, and the fish basket is new (with snow, frozen,
 * Pip and the rainbow hat). Each level has a shape or a joke of its own, and the comment above it
 * says what is special. The hats were dealt by the level tools of `npm run levels around`.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A round pond with the fish basket in the middle: it slides with the first jump and comes back with the next.
  { id: 131, place: 'aurora', role: 'show', dots: 1,
    rows: ['.....', 'rb.rb', '..r..', '.bFb.', '.b.b.'],
    floor: ['x...x', '.....', '.....', '.....', 'x...x'],
    goal: 'right',
    plan: [{ a: 6, b: 11 }, { a: 9, b: 14 }, { a: 10, b: 11 }],
    lesson: { idea: 'basket' },
  },

  // A fir tree with the fish basket hung in its top for a star.
  { id: 132, place: 'aurora', role: 'use', dots: 1,
    rows: ['..rF.', '.y.y.', '.yry.', 'y.r.y'],
    goal: 'right',
    plan: [{ a: 2, b: 7 }, { a: 18, b: 19 }],
  },

  // A fish drawn with penguins, with the basket for its eye.
  { id: 133, place: 'aurora', role: 'twist', dots: 2,
    rows: ['.byr.y', 'byFry.', '.ryb.y', '......'],
    goal: 'right',
    plan: [{ a: 10, b: 11 }, { a: 16, b: 17 }],
  },

  // A sledge with fresh snow under both runners, and the fish on board.
  { id: 134, place: 'aurora', role: 'choice', dots: 2,
    rows: ['.....', 'ryyrr', '.rFr.', 'yy.yy', '..r..'],
    floor: ['x...x', '.....', '.....', '~...~', '.....'],
    goal: 'left',
    plan: [{ a: 16, b: 17 }, { a: 7, b: 12 }, { a: 15, b: 20 }, { a: 19, b: 24 }],
  },

  // The larder: the fish lie in the middle, with frozen friends in the door.
  { id: 135, place: 'aurora', role: 'breather', dots: 1,
    rows: ['.yyr.', 'YyFyy', 'Y...r', '.yry.'],
    goal: 'left',
    plan: [{ a: 11, b: 16 }, { a: 0, b: 5 }, { a: 14, b: 19 }],
  },

  // A market stall with the fish under its roof: Pip walks over and back.
  { id: 136, place: 'aurora', role: 'think', dots: 2,
    rows: ['.rgr.', '.yFr.', 'gybbg', 'y...b'],
    pip: 'right',
    goal: 'right',
    plan: [{ a: 15, b: 16 }, { a: 14, b: 19, pip: 'left' }, { a: 1, b: 6, pip: 'right' }],
  },

  // A fishing boat with its sail up, and the catch has to end up on the left.
  { id: 137, place: 'aurora', role: 'think', dots: 2,
    rows: ['.bb..', '.yb..', 'bbFb.', 'byybb'],
    goal: 'left',
    plan: [{ a: 6, b: 7 }, { a: 12, b: 17 }, { a: 15, b: 16 }, { a: 4, b: 9 }],
  },

  // A round table with the fish and the rainbow hat as guests of honour.
  { id: 138, place: 'aurora', role: 'think', dots: 2,
    rows: ['.ryr.', 'ryF.r', 'r.*.g', '.ygg.'],
    goal: 'right',
    plan: [{ a: 0, b: 1 }, { a: 13, b: 14 }, { a: 10, b: 15 }],
  },

  // A queue at the fish stall with the basket in front: Pip holds the first jump, then walks.
  { id: 139, place: 'aurora', role: 'peak', dots: 3,
    rows: ['...F.', 'bgbrg', '.b.r.', 'ygyyr'],
    pip: 'left',
    goal: 'right',
    plan: [{ a: 6, b: 11, pip: 'left' }, { a: 18, b: 19, pip: 'left' }, { a: 15, b: 16, pip: 'right' }],
  },

  // A fishing net with the basket caught in the middle: row after row for a feast.
  { id: 140, place: 'aurora', role: 'feast', dots: 1,
    rows: ['y.b.r', 'bryrb', 'y.F.y', 'ryrry', 'b.b.b'],
    goal: 'left',
    plan: [{ a: 15, b: 16 }, { a: 0, b: 5 }, { a: 15, b: 16 }, { a: 4, b: 9 }],
  },
];
