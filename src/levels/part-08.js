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
    rows: ['.r.rr', '.b...', 'b..r.', '..rbr'],
    floor: ['.....', '..##.', '.....', '.....'],
    four: true,
    plan: [{ a: 13, b: 18 }, { a: 1, b: 2 }],
  },

  // A ladder with two cubes, one above the other: each melts at its own jump.
  { id: 72, place: 'crystal', role: 'use', dots: 1,
    rows: ['.yb.', '.By.', '.bY.', '.yy.', 'y...'],
    four: true,
    plan: [{ a: 12, b: 16 }, { a: 1, b: 2 }],
  },

  // A tunnel: the floe goes down on the left three times, and Pip holds the last jump.
  { id: 73, place: 'crystal', role: 'twist', dots: 2,
    rows: ['y...b', 'rb..b', '.bybr', '.r.by'],
    four: true,
    pip: 'right',
    plan: [{ a: 8, b: 9, pip: 'left' }, { a: 10, b: 11, pip: 'left' }, { a: 10, b: 11, pip: 'left' }, { a: 0, b: 5 }],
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

  // Two ice blocks make a gate, and the floe tips to the front and to both sides.
  { id: 77, place: 'crystal', role: 'think', dots: 2,
    rows: ['gg.gb', 'b...b', 'bb.gg', '.gb..'],
    floor: ['.....', '.#.#.', '.....', '.....'],
    four: true,
    plan: [{ a: 2, b: 3 }, { a: 12, b: 17 }, { a: 16, b: 17 }],
  },

  // A den with a friend frozen on either side: both have to melt before the last jump.
  { id: 78, place: 'crystal', role: 'think', dots: 2,
    rows: ['rRr..', 'r.y.r', 'R.rry', 'rr...', '.yrr.'],
    floor: ['.....', '.....', '.....', '.....', 'x...x'],
    four: true,
    plan: [{ a: 12, b: 17 }, { a: 2, b: 7 }, { a: 3, b: 4 }],
  },

  // A maze of little groups: Pip has to go over before the second jump.
  { id: 79, place: 'crystal', role: 'peak', dots: 3,
    rows: ['rr.gr', '..b..', 'bb.bb', 'g.r.r', 'bg..r'],
    four: true,
    pip: 'left',
    plan: [{ a: 11, b: 12, pip: 'left' }, { a: 2, b: 3, pip: 'right' }, { a: 15, b: 20 }, { a: 22, b: 23 }],
  },

  // A feast round one heap of snow, with five swaps that tip the floe to three sides.
  { id: 80, place: 'crystal', role: 'feast', dots: 1,
    rows: ['yb.b.', '.g.ry', 'bry.y', 'grgyg', 'g.g.y'],
    floor: ['.....', '.....', '.....', '.....', '...~.'],
    four: true,
    plan: [{ a: 19, b: 24 }, { a: 5, b: 10 }, { a: 0, b: 5 }, { a: 15, b: 16 }, { a: 22, b: 23 }],
  },
];
