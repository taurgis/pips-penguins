/**
 * @file Part 9, levels 81 to 90: the whale bay, with a young sea elephant on the ice
 * (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment above it says
 * what is special. The hats were dealt by `npm run levels around` on drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A bowl with a sleeper at its foot: the first jump slides everybody along, the sleeper too, then two rows
  // jump and the sleeper's side stays down.
  { id: 81, place: 'bay', role: 'show', dots: 1,
    rows: ['...yb', '..yb.', '..b..', '..ry.', '.E.rr'],
    plan: [{ a: 17, b: 22 }, { a: 10, b: 11 }, { a: 10, b: 15 }],
    lesson: { idea: 'elephant' },
  },

  // Two jumps: one gathers the crowd round the sleeper, then two rows jump in a row and the sleeper's side
  // still goes down.
  { id: 82, place: 'bay', role: 'use', dots: 1,
    rows: ['..Eg.', '..bgr', '..grb', '..br.'],
    plan: [{ a: 8, b: 9 }, { a: 8, b: 9 }],
  },

  // A wide, low floe with two heaps of snow: they catch the slide, and after it the sleeper keeps its side
  // down.
  { id: 83, place: 'bay', role: 'twist', dots: 2,
    rows: ['..rE..', '.yrr..', 'ybybb.'],
    floor: ['....~.', '.....~', '......'],
    plan: [{ a: 7, b: 13 }, { a: 9, b: 15 }, { a: 3, b: 9 }],
  },

  // A wide round floe with Pip and the sleeper: after the first jump Pip walks over, and back.
  { id: 84, place: 'bay', role: 'choice', dots: 2,
    rows: ['...r..', 'rryrr.', 'byyb..', '.rb...', '...E..'],
    floor: ['x....x', '......', '......', '......', 'x....x'],
    pip: 'right',
    plan: [{ a: 7, b: 8, pip: 'right' }, { a: 11, b: 17, pip: 'left' }, { a: 16, b: 22, pip: 'right' }],
  },

  // A tall narrow floe with one penguin in ice: the first jump melts it, and the chain that follows
  // ends beside the sleeper.
  { id: 85, place: 'bay', role: 'breather', dots: 1,
    rows: ['.E.b', '..bg', '.gbb', '..gB', '...b'],
    plan: [{ a: 6, b: 7 }],
  },

  // Front and back: the floe goes down at the front for three jumps, and then the sleeper takes it to the
  // left.
  { id: 86, place: 'bay', role: 'think', dots: 2,
    rows: ['.bbyb', '..rr.', 'E.rg.', '.ygyg'],
    four: true,
    plan: [{ a: 3, b: 4 }, { a: 13, b: 18 }, { a: 16, b: 17 }],
  },

  // A tall floe with a crowd: one jump slides them together, then three rows leave one by one while the
  // sleeper keeps its side down.
  { id: 87, place: 'bay', role: 'think', dots: 2,
    rows: ['.bg.', '.ygg', '.byy', 'bgg.', '.gE.'],
    plan: [{ a: 5, b: 9 }, { a: 6, b: 10 }, { a: 10, b: 14 }, { a: 11, b: 15 }],
  },

  // Snow along the front: the first slide ends in it, and the rest has to go from where it stops.
  { id: 88, place: 'bay', role: 'think', dots: 2,
    rows: ['.bE.b', '.ggrb', '.rbgr', '.b..b'],
    floor: ['.....', '.....', '.....', '~.~..'],
    plan: [{ a: 8, b: 13 }, { a: 2, b: 7 }, { a: 14, b: 19 }],
  },

  // A full little floe with bitten corners: Pip holds, walks over, and the floe goes down on the sleeper's
  // side.
  { id: 89, place: 'bay', role: 'peak', dots: 3,
    rows: ['.b..', 'byb.', 'rry.', 'ryE.'],
    floor: ['x..x', '....', '....', '...x'],
    pip: 'left',
    plan: [{ a: 9, b: 10, pip: 'left' }, { a: 1, b: 5, pip: 'right' }, { a: 9, b: 13 }],
  },

  // A heart of eighteen friends with the sleeper in its shoulder: one jump packs them together, and the
  // sleeper's weight pulls the floe its way.
  { id: 90, place: 'bay', role: 'feast', dots: 1,
    rows: ['.Egyg', '.ybgy', 'rrbr.', '.ryrr', '..byy'],
    plan: [{ a: 12, b: 13 }, { a: 17, b: 22 }, { a: 2, b: 7 }, { a: 10, b: 11 }],
  },
];
