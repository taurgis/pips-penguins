/**
 * @file Part 11, levels 101 to 110: the whale bay, where the sea elephant meets Pip and the hole
 * meets the ideas before it (docs/level-plan.md). Each level has a shape or a joke of its own, and
 * the comment above it says what is special. The hats were dealt by `npm run levels around` on
 * drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A cup of penguins and the sleeper alone again: the jump on its side does nothing, and the one
  // opposite tips the floe.
  { id: 101, place: 'bay', role: 'show', dots: 1,
    rows: ['b...b', 'b...b', 'rbrbr', '.E...'],
    plan: [{ a: 10, b: 11 }, { a: 13, b: 14 }],
  },

  // A little floe with one penguin in ice and a hole in the corner: the first jump melts it, the
  // second sends one down.
  { id: 102, place: 'bay', role: 'use', dots: 1,
    rows: ['ryrr', '.Y..', 'ry..', '....'],
    floor: ['....', '....', '...o', 'x..x'],
    plan: [{ a: 0, b: 1 }, { a: 8, b: 9 }],
  },

  // An S of penguins: the first slide drops one down the hole at the front, and after it the sleeper
  // keeps the floe flat.
  { id: 103, place: 'bay', role: 'twist', dots: 2,
    rows: ['.....', 'b.Er.', 'y.b.r', 'b.y.r', '.y..b'],
    floor: ['.....', '.....', '.....', '.....', '..o..'],
    plan: [{ a: 8, b: 9 }, { a: 10, b: 11 }, { a: 20, b: 21 }],
  },

  // Snow at the front and a hole in the back corner: the first jump drops one down, the second slides
  // one into the snow, and only one of three first swaps can still be won.
  { id: 104, place: 'bay', role: 'choice', dots: 2,
    rows: ['bb..g.', '.gbgbb', '...gb.'],
    floor: ['.....o', '......', '~~....'],
    plan: [{ a: 2, b: 8 }, { a: 10, b: 16 }, { a: 6, b: 12 }],
  },

  // A rest with Pip: he holds at the first jump, and the second sets off another.
  { id: 105, place: 'bay', role: 'breather', dots: 1,
    rows: ['.y..', '.gy.', '.ybg', '.gb.', '.b..'],
    pip: 'left',
    plan: [{ a: 5, b: 6, pip: 'left' }, { a: 17, b: 18, pip: 'left' }],
  },

  // Front and back with a hole at the side: it tips right, back and then forward, and only the last
  // slide goes down it.
  { id: 106, place: 'bay', role: 'think', dots: 2,
    rows: ['brgb', 'r...', 'r...', 'gbgg'],
    floor: ['....', '....', '...o', '....'],
    four: true,
    plan: [{ a: 0, b: 1 }, { a: 12, b: 13 }, { a: 2, b: 3 }],
  },

  // The sleeper in the back corner holds the first jump, and the second packs the crowd into the
  // snow at the front.
  { id: 107, place: 'bay', role: 'think', dots: 2,
    rows: ['.bbgE', 'bg.gg', 'g...g'],
    floor: ['.....', '.....', '..~..'],
    plan: [{ a: 13, b: 14 }, { a: 0, b: 5 }, { a: 7, b: 12 }],
  },

  // Two ice blocks and a hole: a jump from the middle, one to the left, and only the third sends
  // the spare one down.
  { id: 108, place: 'bay', role: 'think', dots: 2,
    rows: ['.ggyy', '.g.g.', '.ryrr', '.....'],
    floor: ['.....', '....o', '#....', '...#.'],
    plan: [{ a: 3, b: 8 }, { a: 11, b: 12 }, { a: 0, b: 1 }],
  },

  // Pip holds, the sleeper holds, and only when Pip has walked over does the floe tip.
  { id: 109, place: 'bay', role: 'peak', dots: 3,
    rows: ['E...', 'ygyy', '.gr.', '.yr.', 'yrgy'],
    pip: 'right',
    plan: [{ a: 17, b: 18, pip: 'right' }, { a: 13, b: 17 }, { a: 4, b: 5, pip: 'left' }],
  },

  // A wide grin round a hole and the sleeper: the first jump sends one down and sets off another,
  // and then the floe stays flat.
  { id: 110, place: 'bay', role: 'feast', dots: 1,
    rows: ['rb.rr', 'b...y', 'bg.gg', 'r.E.y', 'rr.yr'],
    floor: ['.....', '.....', '.....', '.o...', '.....'],
    plan: [{ a: 0, b: 1 }, { a: 23, b: 24 }, { a: 9, b: 14 }],
  },
];
