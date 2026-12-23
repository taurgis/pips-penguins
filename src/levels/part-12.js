/**
 * @file Part 12, levels 111 to 120: the northern lights, and the rainbow hat is new (with snow, frozen,
 * Pip, the sea elephant and the hole). Each level has a shape or a joke of its own, and the
 * comment above it says what is special. The hats were dealt by the level tools of `npm run levels
 * around`.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A rainbow of hats, an arch with the rainbow hat in it, which dives along at the very first swap.
  { id: 111, place: 'aurora', role: 'show', dots: 1,
    rows: ['.bgy.', 'g*.by', 'y...b', '.....'],
    plan: [{ a: 2, b: 7 }, { a: 13, b: 14 }],
    lesson: { idea: 'rainbow' },
  },

  // A comet with a tail of red hats; the rainbow hat finishes a pair at the first swap.
  { id: 112, place: 'aurora', role: 'use', dots: 1,
    rows: ['...ry', '..*ry', '.ry..', 'rr...'],
    plan: [{ a: 6, b: 7 }, { a: 10, b: 15 }],
  },

  // A crown with the rainbow hat on its left point: after the first jump, one swap sends two rows.
  { id: 113, place: 'aurora', role: 'twist', dots: 2,
    rows: ['*.r.g', 'yrggy', '..y..'],
    plan: [{ a: 1, b: 6 }, { a: 4, b: 9 }],
  },

  // A window round two patches of fresh snow: four jumps, and not every first swap is right.
  { id: 114, place: 'aurora', role: 'choice', dots: 2,
    rows: ['brrb', 'r*br', 'b..b', '.rr.', '....'],
    floor: ['....', '....', '.~~.', '....', '....'],
    plan: [{ a: 4, b: 5 }, { a: 6, b: 7 }, { a: 8, b: 12 }, { a: 11, b: 15 }],
  },

  // An igloo with two friends frozen into it: each jump thaws one of them.
  { id: 115, place: 'aurora', role: 'breather', dots: 1,
    rows: ['.gGg.', 'bg*Bb', 'rr.rg', '.....'],
    plan: [{ a: 7, b: 12 }, { a: 6, b: 7 }],
  },

  // A necklace with the rainbow hat in it: Pip holds, walks over, and holds again.
  { id: 116, place: 'aurora', role: 'think', dots: 2,
    rows: ['brb*', '.bg.', 'g..g', 'g..r', '.gr.'],
    pip: 'left',
    plan: [{ a: 16, b: 17, pip: 'left' }, { a: 6, b: 7, pip: 'right' }, { a: 1, b: 5, pip: 'right' }, { a: 7, b: 11 }],
  },

  // A cauldron with the rainbow hat above it, which has to wait for the very last jump.
  { id: 117, place: 'aurora', role: 'think', dots: 2,
    rows: ['.y.b.', 'y.*.y', 'y...y', 'ggygb'],
    plan: [{ a: 0, b: 1 }, { a: 17, b: 18 }, { a: 18, b: 19 }, { a: 10, b: 15 }],
  },

  // A gate with the sea elephant in the doorway: its side stays down.
  { id: 118, place: 'aurora', role: 'think', dots: 2,
    rows: ['bb.bg', '.g.g.', '*g.gb', 'g.b.b', '.bEb.'],
    plan: [{ a: 15, b: 16 }, { a: 13, b: 14 }, { a: 17, b: 18 }],
  },

  // A star round a hole in the ice: the first swap already sends two of them through it.
  { id: 119, place: 'aurora', role: 'peak', dots: 3,
    rows: ['y.*.y', '.ygr.', 'yr.gy', '.ryr.', 'r.y.r'],
    floor: ['.....', '.....', '..o..', '.....', '.....'],
    plan: [{ a: 20, b: 21 }, { a: 5, b: 10 }, { a: 9, b: 14 }],
  },

  // Two teams on both sides of a ditch, a feast of eighteen with the rainbow hat among them.
  { id: 120, place: 'aurora', role: 'feast', dots: 1,
    rows: ['gg.gb', 'bbrbb', '.....', '*rbrr', 'ry.yy'],
    plan: [{ a: 6, b: 7 }, { a: 9, b: 14 }, { a: 17, b: 18 }, { a: 14, b: 19 }],
  },
];
