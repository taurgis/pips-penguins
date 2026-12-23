/**
 * @file Part 9, levels 81 to 90: the whale bay, with a young sea elephant on the ice
 * (docs/level-plan.md). Each level has a shape or a joke of its own, and the comment above it says
 * what is special. The hats were dealt by `npm run levels around` on drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A bowl with a sleeper at its foot: the first jump slides everybody along, the sleeper too, then
  // two rows jump on its side and the floe does not stir.
  { id: 81, place: 'bay', role: 'show', dots: 1,
    rows: ['...yb', '..yb.', '..b..', '..ry.', '.E.rr'],
    plan: [{ a: 17, b: 22 }, { a: 10, b: 11 }, { a: 10, b: 15 }],
    lesson: { idea: 'elephant' },
  },

  // Two jumps: one gathers the crowd round the sleeper, then six dive at once and nothing tips.
  { id: 82, place: 'bay', role: 'use', dots: 1,
    rows: ['..Eg.', '..bgr', '..grb', '..br.'],
    plan: [{ a: 8, b: 9 }, { a: 10, b: 11 }],
  },

  // A wide, low floe with two heaps of snow: they catch the slide, and after it the sleeper keeps
  // the floe level.
  { id: 83, place: 'bay', role: 'twist', dots: 2,
    rows: ['..rE..', '.yrr..', 'ybybb.'],
    floor: ['....~.', '.....~', '......'],
    plan: [{ a: 7, b: 13 }, { a: 9, b: 15 }, { a: 3, b: 9 }],
  },

  // A wide round floe where Pip and the sleeper both hold: after the first jump he has to walk over.
  { id: 84, place: 'bay', role: 'choice', dots: 2,
    rows: ['...y..', 'rryrr.', 'rgrg..', '.yg...', '...E..'],
    floor: ['x....x', '......', '......', '......', 'x....x'],
    pip: 'right',
    plan: [{ a: 14, b: 20, pip: 'right' }, { a: 9, b: 10, pip: 'left' }, { a: 16, b: 22 }],
  },

  // A tall narrow floe with one penguin in ice: the first jump melts it, and the chain that follows
  // ends beside the sleeper.
  { id: 85, place: 'bay', role: 'breather', dots: 1,
    rows: ['.E.b', '..bg', '.gbb', '..gB', '...b'],
    plan: [{ a: 6, b: 7 }, { a: 16, b: 17 }],
  },

  // Front and back: only the jump from the back row tips the floe, the sleeper keeps it down for the
  // other three.
  { id: 86, place: 'bay', role: 'think', dots: 2,
    rows: ['.bbyb', '..rr.', 'E.rg.', '.ygyg'],
    four: true,
    plan: [{ a: 13, b: 18 }, { a: 3, b: 4 }, { a: 16, b: 17 }, { a: 11, b: 16 }],
  },

  // A tall floe with a crowd: one jump slides them together, then three rows leave one by one while
  // the sleeper keeps the floe flat.
  { id: 87, place: 'bay', role: 'think', dots: 2,
    rows: ['.rb.', '.ryb', '.ybr', 'byb.', '.bE.'],
    plan: [{ a: 5, b: 6 }, { a: 10, b: 11 }, { a: 11, b: 15 }],
  },

  // Snow along the front: the first jump slides the crowd into it, and the rest has to go from where
  // it stops.
  { id: 88, place: 'bay', role: 'think', dots: 2,
    rows: ['.yE.r', '.yrrb', '.byrr', '.r..b'],
    floor: ['.....', '.....', '.....', '~.~..'],
    plan: [{ a: 3, b: 4 }, { a: 10, b: 11 }, { a: 11, b: 12 }, { a: 15, b: 16 }],
  },

  // A full little floe with bitten corners: Pip holds, then walks over so that it tips, and holds
  // again.
  { id: 89, place: 'bay', role: 'peak', dots: 3,
    rows: ['.b..', 'byb.', 'rry.', 'ryE.'],
    floor: ['x..x', '....', '....', '...x'],
    pip: 'left',
    plan: [{ a: 9, b: 10, pip: 'left' }, { a: 1, b: 5, pip: 'right' }, { a: 9, b: 13 }],
  },

  // A heart of eighteen friends with the sleeper in its shoulder: one jump packs them together, then
  // two big dives.
  { id: 90, place: 'bay', role: 'feast', dots: 1,
    rows: ['.Eryy', '.yrry', 'ryyr.', '.rbgb', '..ggb'],
    plan: [{ a: 2, b: 3 }, { a: 5, b: 6 }, { a: 17, b: 22 }],
  },
];
