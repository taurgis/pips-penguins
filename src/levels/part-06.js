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
    plan: [{ a: 13, b: 14 }, { a: 6, b: 7 }, { a: 5, b: 6 }],
  },

  // A drift that runs down to the front, with one heap of snow and a cube in the corner.
  { id: 53, place: 'crystal', role: 'twist', dots: 2,
    rows: ['brR..', '.rr..', '..rbr', '...b.'],
    floor: ['.....', '...~.', '.....', '.....'],
    plan: [{ a: 11, b: 12 }, { a: 8, b: 9 }, { a: 4, b: 9 }],
  },

  // The mouth of a cave, two frozen friends in the dark: Pip walks before each of the three jumps.
  { id: 54, place: 'crystal', role: 'choice', dots: 2,
    rows: ['.rgb.', 'rb.rg', 'Br.rg', '..R..'],
    pip: 'left',
    plan: [{ a: 5, b: 6, pip: 'right' }, { a: 3, b: 4, pip: 'left' }, { a: 2, b: 3, pip: 'right' }],
  },

  // A snowflake with a cube at its heart: a rest.
  { id: 55, place: 'crystal', role: 'breather', dots: 1,
    rows: ['g.r.g', '.gBr.', 'gb.rg', '.b.g.', '.....'],
    plan: [{ a: 2, b: 3 }, { a: 0, b: 5 }],
  },

  // A choir of three in the ice: the first jump thaws two of them, the second the last one.
  { id: 56, place: 'crystal', role: 'think', dots: 2,
    rows: ['bb.gb', '.BBB.', 'gb.bb', '.g...'],
    plan: [{ a: 11, b: 12 }, { a: 2, b: 3 }, { a: 0, b: 5 }],
  },

  // A long bridge with two snow steps in the middle and a cube at each end.
  { id: 57, place: 'crystal', role: 'think', dots: 2,
    rows: ['gbggby', '.B..Y.', 'bb..yb'],
    floor: ['......', '..~~..', '......'],
    plan: [{ a: 0, b: 1 }, { a: 2, b: 8 }, { a: 16, b: 17 }],
  },

  // An owl with two frozen eyes: Pip walks over first and holds his side while the eyes melt.
  { id: 58, place: 'crystal', role: 'think', dots: 2,
    rows: ['y...g', 'yYyYy', '.gyy.', '.y.g.'],
    pip: 'right',
    plan: [{ a: 16, b: 17, pip: 'left' }, { a: 7, b: 8, pip: 'right' }, { a: 3, b: 4, pip: 'right' }, { a: 4, b: 9 }],
  },

  // A crystal with a frozen heart: Pip has to go over after the first jump.
  { id: 59, place: 'crystal', role: 'peak', dots: 3,
    rows: ['..g..', '.gyB.', 'gybrb', '.yyr.', '.ryy.'],
    pip: 'right',
    plan: [{ a: 21, b: 22, pip: 'left' }, { a: 22, b: 23, pip: 'right' }, { a: 7, b: 12 }, { a: 9, b: 14, pip: 'left' }],
  },

  // A chandelier with two cubes hanging in it: the feast.
  { id: 60, place: 'crystal', role: 'feast', dots: 1,
    rows: ['grbyyg', 'gYyyRy', '.grgb.', '..bg..'],
    plan: [{ a: 5, b: 11 }, { a: 0, b: 6 }],
  },
];
