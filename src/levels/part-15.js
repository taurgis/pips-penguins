/**
 * @file Part 15, levels 141 to 150: the northern lights, with the fish basket, blocks, snow and the
 * hole. Each level has a shape or a joke of its own, and the comment above it says what is
 * special. The hats were dealt by the level tools of `npm run levels around`.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Blue hats like a little tree with the basket at its foot: it rides along one spot towards the arrows.
  { id: 141, place: 'aurora', role: 'show', dots: 1,
    rows: ['.....', '.b.b.', '.byb.', 'yF..y', '.b.b.'],
    goal: 'left',
    plan: [{ a: 18, b: 23 }, { a: 15, b: 20 }],
  },

  // A diamond with its points along the lines: front, back and both at once.
  { id: 142, place: 'aurora', role: 'use', dots: 1,
    rows: ['..b..', '.r*b.', 'by.yb', '.brr.', '..y..'],
    four: true,
    plan: [{ a: 9, b: 14 }, { a: 17, b: 22 }, { a: 1, b: 6 }],
  },

  // A well between two blocks of ice, with the basket for a bucket.
  { id: 143, place: 'aurora', role: 'twist', dots: 2,
    rows: ['.....', '.grg.', '.r.g.', 'r.F.r', '.r.r.'],
    floor: ['.....', '.....', '#...#', '.....', 'x...x'],
    goal: 'right',
    plan: [{ a: 15, b: 16 }, { a: 8, b: 13 }],
  },

  // A crescent moon round a hole, with snow in the corners: one has to go through first.
  { id: 144, place: 'aurora', role: 'choice', dots: 2,
    rows: ['.yggyg', 'yg....', 'yy....', '.ggyg.'],
    floor: ['......', '....o.', '......', '~....~'],
    plan: [{ a: 0, b: 1 }, { a: 22, b: 23 }, { a: 2, b: 3 }, { a: 5, b: 11 }],
  },

  // A snow fort with the basket inside: one swap clears it all.
  { id: 145, place: 'aurora', role: 'breather', dots: 1,
    rows: ['g...g', 'gbbgb', '.gFg.', 'b.b.b'],
    floor: ['..~..', '.....', '.....', '.....'],
    goal: 'right',
    plan: [{ a: 3, b: 4 }],
  },

  // A treasure chest with the fish and the rainbow hat in it.
  { id: 146, place: 'aurora', role: 'think', dots: 2,
    rows: ['.....', 'gr.ry', 'yr.br', 'yb*gr', 'g.F.b'],
    floor: ['x...x', '.....', '.....', '.....', '.....'],
    goal: 'right',
    plan: [{ a: 16, b: 17 }, { a: 8, b: 9 }, { a: 5, b: 6 }, { a: 18, b: 19 }, { a: 5, b: 10 }],
  },

  // A tug of war with the sea elephant in the middle: Pip takes one side, then walks over.
  { id: 147, place: 'aurora', role: 'think', dots: 2,
    rows: ['br.rb', 'brErb', 'r.y.r', '.y.b.', 'y...b'],
    pip: 'left',
    plan: [{ a: 13, b: 14, pip: 'left' }, { a: 10, b: 11, pip: 'right' }, { a: 2, b: 7 }, { a: 9, b: 14 }],
  },

  // Ice fishing: a hole beside the basket, and four of them go through it.
  { id: 148, place: 'aurora', role: 'think', dots: 2,
    rows: ['.grrg.', 'gr..rg', '.yF...', 'gy..gy'],
    floor: ['......', '..o...', '......', '......'],
    goal: 'right',
    plan: [{ a: 1, b: 7 }, { a: 16, b: 22 }, { a: 0, b: 6 }],
  },

  // A mask with a hole for a nose: here it pays to look two swaps ahead.
  { id: 149, place: 'aurora', role: 'peak', dots: 3,
    rows: ['yybyy', '.y.r.', 'ybrrb', '..*..'],
    floor: ['.....', '..o..', '.....', '.....'],
    plan: [{ a: 5, b: 6 }, { a: 1, b: 2 }, { a: 10, b: 15 }, { a: 4, b: 9 }],
  },

  // A lantern of penguins with the fish for a light, the last feast under the northern lights.
  { id: 150, place: 'aurora', role: 'feast', dots: 1,
    rows: ['.brb.', 'bgrgb', 'gbFbb', 'bGggr', '..b..'],
    goal: 'right',
    plan: [{ a: 3, b: 4 }, { a: 5, b: 10 }, { a: 8, b: 9 }, { a: 14, b: 19 }, { a: 0, b: 5 }],
  },
];
