/**
 * @file Part 6, levels 51 to 60: the ice grotto with frozen penguins, later with fresh snow and Pip
 * (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment above it says
 * what is special. The hats were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A string of friends with one ice cube in the middle: the first jump beside it melts it.
  { id: 51, place: 'crystal', role: 'show', dots: 1,
    rows: ['.....', 'rgYrr', '.g.y.', '..gy.'],
    plan: [{ a: 16, b: 17 }, { a: 6, b: 7 }],
    lesson: { idea: 'frozen' },
  },

  // Two towers, each with a frozen friend on the outside: two cubes, and each melts at another jump.
  { id: 52, place: 'crystal', role: 'use', dots: 1,
    rows: ['yb.gr', 'Ry.gB', 'yb.rg', '.....'],
    plan: [{ a: 13, b: 14 }, { a: 6, b: 7 }, { a: 8, b: 9 }],
  },

  // A drift that runs down to the front, with one heap of snow and a cube in the corner.
  { id: 53, place: 'crystal', role: 'twist', dots: 2,
    rows: ['brR..', '.rr..', '..rbr', '...b.'],
    floor: ['.....', '...~.', '.....', '.....'],
    plan: [{ a: 11, b: 12 }, { a: 8, b: 9 }, { a: 0, b: 5 }],
  },

  // The mouth of a cave, two frozen friends in the dark: after the first jump Pip has to go over.
  { id: 54, place: 'crystal', role: 'choice', dots: 2,
    rows: ['.gbb.', 'bg.yb', 'gB.Yb', '..y..'],
    pip: 'left',
    plan: [{ a: 3, b: 4, pip: 'left' }, { a: 5, b: 6, pip: 'right' }, { a: 3, b: 4 }],
  },

  // A snowflake with a cube at its heart: a rest.
  { id: 55, place: 'crystal', role: 'breather', dots: 1,
    rows: ['g.y.g', '.gBg.', 'by.gg', '.b.y.', '.....'],
    plan: [{ a: 8, b: 9 }, { a: 1, b: 6 }, { a: 8, b: 9 }],
  },

  // A choir of three in the ice: one jump beside them, and all three can sing.
  { id: 56, place: 'crystal', role: 'think', dots: 2,
    rows: ['by.bb', '.BBB.', 'bb.by', '.y...'],
    plan: [{ a: 12, b: 13 }, { a: 1, b: 2 }, { a: 4, b: 9 }],
  },

  // A long bridge with two snow steps in the middle and a cube at each end.
  { id: 57, place: 'crystal', role: 'think', dots: 2,
    rows: ['bbrryr', '.B..Y.', 'bb..yb'],
    floor: ['......', '..~~..', '......'],
    plan: [{ a: 4, b: 5 }, { a: 8, b: 9 }, { a: 2, b: 8 }],
  },

  // An owl with two frozen eyes: Pip holds one side, and then has to fly over.
  { id: 58, place: 'crystal', role: 'think', dots: 2,
    rows: ['r...g', 'yYgYg', '.rgg.', '.g.r.'],
    pip: 'right',
    plan: [{ a: 16, b: 17 }, { a: 13, b: 14, pip: 'left' }, { a: 0, b: 5 }],
  },

  // A crystal with a frozen heart: Pip has to go over before the last jump.
  { id: 59, place: 'crystal', role: 'peak', dots: 3,
    rows: ['..r..', '.bbr.', 'byRby', '.gyb.', '.bgg.'],
    pip: 'right',
    plan: [{ a: 5, b: 10, pip: 'right' }, { a: 17, b: 22, pip: 'right' }, { a: 13, b: 18, pip: 'right' }, { a: 11, b: 12, pip: 'left' }],
  },

  // A chandelier with two cubes hanging in it: the feast.
  { id: 60, place: 'crystal', role: 'feast', dots: 1,
    rows: ['grbyyg', 'gYyyRy', '.grgb.', '..bg..'],
    plan: [{ a: 5, b: 11 }, { a: 16, b: 17 }, { a: 5, b: 11 }],
  },
];
