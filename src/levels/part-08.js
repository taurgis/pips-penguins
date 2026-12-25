/**
 * @file Part 8, levels 71 to 80: the ice grotto where front and back meet Pip, frozen penguins, fresh
 * snow and ice blocks (docs/level-plan.md). Each level has a shape or a joke of its own, and the
 * comment above it says what is special. The hats were dealt by `npm run levels around` on the
 * drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two pillars of ice in the grotto: whoever slides against them stops there.
  { id: 71, place: 'crystal', role: 'show', dots: 1,
    rows: ['.rg.r', 'r..rg', '..r.r', '..g..'],
    floor: ['...#.', '.....', '...#.', '.....'],
    four: true,
    plan: [{ a: 8, b: 9 }, { a: 2, b: 7 }, { a: 7, b: 12 }],
  },

  // A ladder with two cubes, one above the other: each melts at its own jump.
  { id: 72, place: 'crystal', role: 'use', dots: 1,
    rows: ['.yb.', '.By.', '.bY.', '.gg.', 'g...'],
    four: true,
    plan: [{ a: 12, b: 16 }, { a: 1, b: 2 }],
  },

  // A tunnel: the floe tips to the front and to the side, and Pip holds the last jump.
  { id: 73, place: 'crystal', role: 'twist', dots: 2,
    rows: ['y...b', 'bb..b', '.ybyy', '.y.yb'],
    four: true,
    pip: 'right',
    plan: [{ a: 7, b: 12 }, { a: 11, b: 12, pip: 'right' }, { a: 14, b: 19 }],
  },

  // Two heaps of snow that look out of the dark like eyes: one wrong first swap.
  { id: 74, place: 'crystal', role: 'choice', dots: 2,
    rows: ['r.r.r', 'ry.ry', '.....', '.rg..', '..ygg'],
    floor: ['.....', '.....', '.~.~.', '.....', '.....'],
    four: true,
    plan: [{ a: 17, b: 22 }, { a: 3, b: 4 }, { a: 10, b: 11 }],
  },

  // A ribbon across the grotto with two cubes on a slant: a rest.
  { id: 75, place: 'crystal', role: 'breather', dots: 1,
    rows: ['bgrg.', '.B.r.', '.y.R.', '.byyg', '.....'],
    four: true,
    plan: [{ a: 11, b: 16 }, { a: 2, b: 3 }, { a: 3, b: 4 }],
  },

  // Two arches side by side: Pip moves over after the first jump.
  { id: 76, place: 'crystal', role: 'think', dots: 2,
    rows: ['.gryr.', 'gy..gr', 'y.bb.b'],
    four: true,
    pip: 'right',
    plan: [{ a: 16, b: 17 }, { a: 2, b: 3, pip: 'left' }, { a: 2, b: 8 }],
  },

  // Two ice blocks make a gate, and the floe tips to the back and to both sides.
  { id: 77, place: 'crystal', role: 'think', dots: 2,
    rows: ['gb.gb', 'g...g', 'bb.bb', '.gg..'],
    floor: ['.....', '.#.#.', '.....', '.....'],
    four: true,
    plan: [{ a: 12, b: 13 }, { a: 10, b: 11 }, { a: 4, b: 9 }],
  },

  // A den with a friend frozen on either side: both have to melt before the last jump.
  { id: 78, place: 'crystal', role: 'think', dots: 2,
    rows: ['bbgby', '.g.g.', 'YY.yy', '.y...'],
    four: true,
    plan: [{ a: 2, b: 7 }, { a: 16, b: 17 }, { a: 7, b: 12 }, { a: 17, b: 18 }],
  },

  // A maze of little groups: Pip has to go over before the fourth jump.
  { id: 79, place: 'crystal', role: 'peak', dots: 3,
    rows: ['br.bb', '..r..', 'rr.ry', 'b.y.y', 'rb..b'],
    four: true,
    pip: 'left',
    plan: [{ a: 12, b: 13 }, { a: 15, b: 20 }, { a: 22, b: 23 }, { a: 23, b: 24, pip: 'right' }, { a: 9, b: 14 }],
  },

  // A feast round one heap of snow, with five swaps that tip the floe to three sides.
  { id: 80, place: 'crystal', role: 'feast', dots: 1,
    rows: ['yb.b.', '.g.ry', 'bry.y', 'grgyg', 'g.g.y'],
    floor: ['.....', '.....', '.....', '.....', '...~.'],
    four: true,
    plan: [{ a: 19, b: 24 }, { a: 5, b: 10 }, { a: 0, b: 5 }, { a: 15, b: 16 }, { a: 22, b: 23 }],
  },
];
