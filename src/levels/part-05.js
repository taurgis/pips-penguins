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
  // A winding slide, with a block of ice in one bend and a heap of snow at the bottom.
  { id: 42, place: 'slide', role: 'use', dots: 1,
    rows: ['g...', 'yg..', '.yg.', '.y.r', '..rr'],
    floor: ['...~', '....', '....', '..#.', '.~..'],
    plan: [{ a: 4, b: 5 }, { a: 15, b: 19 }],
  },
  // A ski jump with a block at its foot: Pip holds one side while the others come down.
  { id: 43, place: 'slide', role: 'twist', dots: 2,
    rows: ['yyry.', '..gg.', '...gr', '...r.'],
    floor: ['.....', '.....', '..#..', '.....'],
    pip: 'right',
    plan: [{ a: 2, b: 3, pip: 'right' }, { a: 4, b: 9, pip: 'right' }, { a: 3, b: 4 }],
  },
  // A helter-skelter in two hats: Pip walks twice on the way down.
  { id: 44, place: 'slide', role: 'choice', dots: 2,
    rows: ['rryr', '...y', '.yr.', 'y...', 'ryyr'],
    floor: ['....', '....', '...~', '..~.', '....'],
    pip: 'left',
    plan: [{ a: 2, b: 3, pip: 'left' }, { a: 12, b: 16, pip: 'right' }, { a: 14, b: 15, pip: 'left' }],
  },
  // Three sledge tracks and nothing in the way: a rest, with a chain.
  { id: 45, place: 'slide', role: 'breather', dots: 1,
    rows: ['yrbg.', '.yrbg', 'ybrg.', '.....'],
    plan: [{ a: 1, b: 2 }, { a: 5, b: 6 }],
  },
  // A snow monster with two blocks of ice for eyes: what stops whom decides the order.
  { id: 46, place: 'slide', role: 'think', dots: 2,
    rows: ['rgygg', 'r.y.r', 'yr.rr', '.....'],
    floor: ['.....', '.#.#.', '..~..', '....~'],
    plan: [{ a: 10, b: 11 }, { a: 1, b: 2 }, { a: 9, b: 14 }],
  },
  // A sailing boat: one jump first, and then Pip has to walk over to the other side.
  { id: 47, place: 'slide', role: 'think', dots: 2,
    rows: ['..b.', '..by', '..yb', 'rrbb', '.bry'],
    pip: 'left',
    plan: [{ a: 13, b: 17, pip: 'left' }, { a: 8, b: 9, pip: 'right' }, { a: 15, b: 19 }],
  },
  // A queue for the slide: one stops in the snow, and Pip changes sides for the last jump.
  { id: 48, place: 'slide', role: 'think', dots: 2,
    rows: ['ggygy.', '..gbgg', 'bby...'],
    floor: ['......', '......', '...~.~'],
    pip: 'right',
    plan: [{ a: 2, b: 3, pip: 'right' }, { a: 9, b: 15 }, { a: 3, b: 9, pip: 'left' }],
  },
  // A throne with a block for a footstool: the hardest of the snow slide.
  { id: 49, place: 'slide', role: 'peak', dots: 3,
    rows: ['r...y', 'b...r', 'ybybr', 'b...b', 'by.yy'],
    floor: ['.....', '.....', '.....', '..#..', '.....'],
    pip: 'right',
    plan: [{ a: 5, b: 10, pip: 'right' }, { a: 3, b: 4, pip: 'left' }, { a: 10, b: 11, pip: 'left' }, { a: 13, b: 18 }],
  },
  // A long sledge loaded to the brim, with ice and snow as cargo: the feast that ends the slide.
  { id: 50, place: 'slide', role: 'feast', dots: 1,
    rows: ['rrbyby', 'gbgryg', '.b..b.', '...b..'],
    floor: ['......', '......', '..##..', '.~..~.'],
    plan: [{ a: 1, b: 2 }, { a: 4, b: 10 }, { a: 2, b: 8 }, { a: 16, b: 17 }],
  },
];
