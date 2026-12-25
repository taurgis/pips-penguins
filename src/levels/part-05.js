/**
 * @file Part 5, levels 41 to 50: the snow slide with what it has met: Pip with fresh snow, the ice
 * block with fresh snow and Pip with the ice block, and one level with none (docs/level-plan.md).
 * Each level has a shape or a joke of its own, and the comment above it says what is special. The
 * hats were dealt by `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two sledges side by side and one friend behind: Pip holds, and the snow catches one.
  { id: 41, place: 'slide', role: 'show', dots: 1,
    rows: ['yb.bb', 'yr.rr', '..y..', '.....'],
    floor: ['.....', '.....', '.~...', '.....'],
    pip: 'left',
    plan: [{ a: 1, b: 2, pip: 'left' }, { a: 10, b: 11 }],
  },
  // A winding slide, with a block of ice in one bend and two heaps of snow.
  { id: 42, place: 'slide', role: 'use', dots: 1,
    rows: ['yb.r.', 'yrb..', 'r.y..', '..b.g', '..gg.'],
    floor: ['.~..x', '.....', '...~.', '#....', 'x....'],
    plan: [{ a: 19, b: 24 }, { a: 10, b: 11 }, { a: 11, b: 16 }, { a: 0, b: 1 }],
  },
  // A ski jump with a block at its foot: Pip holds one side while the others come down.
  { id: 43, place: 'slide', role: 'twist', dots: 2,
    rows: ['rrbr.', '..gb.', '...gg', '...b.'],
    floor: ['.....', '.....', '..#..', '.....'],
    pip: 'left',
    plan: [{ a: 2, b: 3, pip: 'left' }, { a: 13, b: 18, pip: 'right' }],
  },
  // A helter-skelter in two hats: Pip walks over before the first jump.
  { id: 44, place: 'slide', role: 'choice', dots: 2,
    rows: ['yybb', '...y', '.bb.', 'y...', 'byyb'],
    floor: ['....', '....', '...~', '..~.', '....'],
    pip: 'left',
    plan: [{ a: 12, b: 16, pip: 'right' }, { a: 2, b: 6, pip: 'right' }, { a: 3, b: 7 }, { a: 15, b: 19 }],
  },
  // Three sledge tracks and nothing in the way: a rest, with a chain.
  { id: 45, place: 'slide', role: 'breather', dots: 1,
    rows: ['yrbg.', '.yrbg', 'ybrg.', '.....'],
    plan: [{ a: 1, b: 2 }],
  },
  // A snow monster with a block of ice and two heaps of snow: what stops whom decides the order.
  { id: 46, place: 'slide', role: 'think', dots: 2,
    rows: ['.yrby.', '..bryy', '.rby.y'],
    floor: ['.....~', '......', '#...~.'],
    plan: [{ a: 2, b: 3 }, { a: 10, b: 11 }, { a: 16, b: 17 }],
  },
  // A sailing boat: one jump first, and then Pip has to walk over to the other side.
  { id: 47, place: 'slide', role: 'think', dots: 2,
    rows: ['..g.', '..gr', '..rg', 'rbrr', '.bbr'],
    pip: 'left',
    plan: [{ a: 12, b: 13, pip: 'left' }, { a: 10, b: 11, pip: 'right' }, { a: 15, b: 19 }],
  },
  // A queue for the slide: one stops in the snow, and Pip changes sides after the first jump.
  { id: 48, place: 'slide', role: 'think', dots: 2,
    rows: ['rrbrb.', '..bryy', 'yrr...'],
    floor: ['......', '......', '...~.~'],
    pip: 'right',
    plan: [{ a: 2, b: 3, pip: 'left' }, { a: 2, b: 8, pip: 'left' }, { a: 6, b: 12 }],
  },
  // A throne with a block for a footstool: the hardest of the snow slide.
  { id: 49, place: 'slide', role: 'peak', dots: 3,
    rows: ['b...r', 'g...r', 'rbgbg', 'b...b', 'gg.gb'],
    floor: ['.....', '.....', '.....', '..#..', '.....'],
    pip: 'right',
    plan: [{ a: 13, b: 14, pip: 'left' }, { a: 10, b: 11, pip: 'left' }, { a: 5, b: 10 }, { a: 10, b: 15 }],
  },
  // A long sledge loaded to the brim, with ice and snow as cargo: the feast that ends the slide.
  { id: 50, place: 'slide', role: 'feast', dots: 1,
    rows: ['yryyrg', 'rbbgrb', '.r..g.', '...r..'],
    floor: ['......', '......', '..##..', '.~..~.'],
    plan: [{ a: 0, b: 1 }, { a: 16, b: 22 }, { a: 10, b: 11 }],
  },
];
