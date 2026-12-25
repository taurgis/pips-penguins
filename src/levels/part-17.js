/**
 * @file Part 17, levels 161 to 170: the snowstorm, with two floes that come back with fresh snow or
 * an ice block, and other ideas in between (docs/level-plan.md). Each level has a shape or a joke of
 * its own, and the comment above it says what is special. The hats were dealt by
 * `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two little floes, one with a heap of snow: the first slide ends in it.
  { id: 161, place: 'storm', role: 'show', dots: 1,
    rows: ['yy..yr', '..ggr.', '.g.r..'],
    floor: ['......', '......', '....~.'],
    floes: 2,
    plan: [{ a: 7, b: 13 }, { a: 16, b: 17 }, { a: 2, b: 3 }],
  },

  // A snowflake with snow to stop in: every swap tips the floe to the front or the back.
  { id: 162, place: 'storm', role: 'use', dots: 1,
    rows: ['..r..', '.ybb.', 'br.yb', '.bbr.', '..y..'],
    floor: ['.....', '.....', '.....', '~....', '.~...'],
    four: true,
    plan: [{ a: 9, b: 14 }, { a: 16, b: 21 }, { a: 17, b: 22 }],
  },

  // A diamond on one floe and a cross on the other, with the hat for everybody at its foot.
  { id: 163, place: 'storm', role: 'twist', dots: 2,
    rows: ['.r.y.b', 'r.y.b.', '.r.*.b'],
    floes: 2,
    plan: [{ a: 6, b: 7 }, { a: 8, b: 9 }],
  },

  // The fish basket has to end on the left, and Pip walks over for the last jump.
  { id: 164, place: 'storm', role: 'choice', dots: 2,
    rows: ['...by.', '.y..gF', '...bgy', '...b.g'],
    floor: ['.....x', '......', '......', 'x.....'],
    pip: 'right',
    goal: 'left',
    plan: [{ a: 3, b: 9 }, { a: 22, b: 23, pip: 'right' }, { a: 16, b: 17, pip: 'left' }],
  },

  // A woolly hat and a winding path, with a friend frozen: a rest with a long chain.
  { id: 165, place: 'storm', role: 'breather', dots: 1,
    rows: ['.g....', '....y.', 'g.yg.y', 'ggy.Gg', 'y.ggy.'],
    floes: 2,
    plan: [{ a: 19, b: 25 }, { a: 0, b: 6 }, { a: 23, b: 29 }],
  },

  // A doorway and a snowman with a block of ice at its foot.
  { id: 166, place: 'storm', role: 'think', dots: 2,
    rows: ['ryr.y.', 'y.bbry', 'y.b.b.', '...bby'],
    floor: ['......', '......', '...#..', '......'],
    floes: 2,
    plan: [{ a: 0, b: 1 }, { a: 9, b: 10 }, { a: 3, b: 9 }, { a: 17, b: 23 }, { a: 20, b: 21 }],
  },

  // A wheel of penguins round a hole: one has no two friends, and the floe tips to the front and to both
  // sides.
  { id: 167, place: 'storm', role: 'think', dots: 2,
    rows: ['.byr.', 'r.g.g', 'rb.gg', 'b.y.y', '.ygg.'],
    floor: ['.....', '.....', '..o..', '.....', '.....'],
    four: true,
    plan: [{ a: 8, b: 13 }, { a: 19, b: 24 }, { a: 23, b: 24 }, { a: 20, b: 21 }],
  },

  // A horseshoe of friends round the sleeping sea elephant, as a shelter from the storm.
  { id: 168, place: 'storm', role: 'think', dots: 2,
    rows: ['ygyby', '....b', '..E.b', 'yygyg'],
    four: true,
    plan: [{ a: 17, b: 18 }, { a: 3, b: 4 }, { a: 1, b: 2 }, { a: 16, b: 17 }],
  },

  // A cross and a cup: the hardest of this part, with the hat for everybody on the cup's rim.
  { id: 169, place: 'storm', role: 'peak', dots: 3,
    rows: ['y.y*.r', '.y.b.r', 'b.brbb'],
    floes: 2,
    plan: [{ a: 15, b: 16 }, { a: 1, b: 7 }, { a: 16, b: 17 }, { a: 12, b: 13 }],
  },

  // Two fir trees in the snow, full of friends: the feast, with five swaps.
  { id: 170, place: 'storm', role: 'feast', dots: 1,
    rows: ['.y..y.', 'gy..gy', 'grrgrg', 'bgybby'],
    floor: ['~.~...', '......', '......', '......'],
    floes: 2,
    plan: [{ a: 15, b: 16 }, { a: 17, b: 23 }, { a: 18, b: 19 }, { a: 19, b: 20 }, { a: 12, b: 18 }],
  },
];
