/**
 * @file Part 8, levels 71 to 80: the ice grotto where front and back meet Pip, frozen penguins, fresh
 * snow and ice blocks (docs/level-plan.md). Each level has a shape or a joke of its own, and the
 * comment above it says what is special. The hats were dealt by `npm run levels around` on the
 * drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // A pillar of ice in the middle of the grotto: whoever slides against it stops there.
  { id: 71, place: 'crystal', role: 'show', dots: 1,
    rows: ['gg.rg', '.....', '.yyr.', '..ry.'],
    floor: ['.....', '..#..', '.....', '.....'],
    four: true,
    plan: [{ a: 13, b: 18 }, { a: 12, b: 13 }],
  },

  // Two pairs of towers with a cube in each: one melts at the first jump, the other at the second.
  { id: 72, place: 'crystal', role: 'use', dots: 1,
    rows: ['by.yb', 'By.yB', 'yb.by', '.....'],
    four: true,
    plan: [{ a: 10, b: 11 }, { a: 18, b: 19 }, { a: 10, b: 15 }],
  },

  // A tunnel: Pip holds at the first jump, and after it the floe rocks to the front and back.
  { id: 73, place: 'crystal', role: 'twist', dots: 2,
    rows: ['.rrb.', 'gg.gb', 'r...b', '.....'],
    four: true,
    pip: 'right',
    plan: [{ a: 3, b: 4, pip: 'right' }, { a: 7, b: 8 }],
  },

  // Two heaps of snow that look out of the dark like eyes: one wrong first swap.
  { id: 74, place: 'crystal', role: 'choice', dots: 2,
    rows: ['r.r.b', 'gr.rb', '.....', '.rr..', '..ggb'],
    floor: ['.....', '.....', '.~.~.', '.....', '.....'],
    four: true,
    plan: [{ a: 2, b: 7 }, { a: 20, b: 21 }, { a: 10, b: 11 }],
  },

  // A butterfly with a cube in each wing: a rest, and one wing melts after the other.
  { id: 75, place: 'crystal', role: 'breather', dots: 1,
    rows: ['yb.br', 'yR.Rb', '.....', 'yr.rr'],
    four: true,
    plan: [{ a: 10, b: 15 }, { a: 4, b: 9 }],
  },

  // Two arches side by side: twice the floe stays level, and only then does Pip move over.
  { id: 76, place: 'crystal', role: 'think', dots: 2,
    rows: ['.bbyy.', 'br..yy', 'r.ry.y'],
    four: true,
    pip: 'right',
    plan: [{ a: 0, b: 6 }, { a: 7, b: 13 }, { a: 4, b: 5, pip: 'left' }],
  },

  // Two ice blocks make a gate: whoever slides to them stays in front.
  { id: 77, place: 'crystal', role: 'think', dots: 2,
    rows: ['gg.gy', 'r...y', 'rr.rr', '.ry..'],
    floor: ['.....', '.#.#.', '.....', '.....'],
    four: true,
    plan: [{ a: 12, b: 13 }, { a: 2, b: 3 }, { a: 3, b: 4 }],
  },

  // A den with a friend frozen on either side: both have to melt before the last jump.
  { id: 78, place: 'crystal', role: 'think', dots: 2,
    rows: ['rrbrr', '.R.B.', 'bb.bb', '.r...'],
    four: true,
    plan: [{ a: 12, b: 13 }, { a: 1, b: 2 }, { a: 16, b: 17 }],
  },

  // A maze of little groups: Pip has to go over right after the first jump.
  { id: 79, place: 'crystal', role: 'peak', dots: 3,
    rows: ['rb.gb', '..b..', 'gg.rg', 'g.g.r', 'rr..r'],
    four: true,
    pip: 'left',
    plan: [{ a: 11, b: 16 }, { a: 5, b: 6, pip: 'right' }, { a: 8, b: 9, pip: 'right' }, { a: 3, b: 4 }],
  },

  // A feast round one heap of snow, with five swaps that tip the floe back and forth.
  { id: 80, place: 'crystal', role: 'feast', dots: 1,
    rows: ['ggryy', 'y.b.b', 'gr.rr', 'gbgrr', '..g..'],
    floor: ['.....', '.....', '..~..', '.....', '.....'],
    four: true,
    plan: [{ a: 11, b: 12 }, { a: 2, b: 7 }, { a: 16, b: 21 }, { a: 7, b: 12 }, { a: 21, b: 22 }],
  },
];
