/**
 * @file Part 17, levels 161 to 170: the snowstorm, with two floes that come back with fresh snow or
 * an ice block, and other ideas in between (docs/level-plan.md). Each level has a shape or a joke of
 * its own, and the comment above it says what is special. The hats were dealt by
 * `npm run levels around` on the drawn floes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two chessboards, one with drifts of snow down its middle: the first slide ends in the snow.
  { id: 161, place: 'storm', role: 'show', dots: 1,
    rows: ['g.gb.g', '.b..b.', 'b.gg.b', '.b..g.'],
    floor: ['.~....', '......', '.~....', '......'],
    floes: 2,
    plan: [{ a: 16, b: 22 }, { a: 4, b: 5 }, { a: 2, b: 3 }],
  },

  // A snowflake with snow to stop in: every swap tips the floe to the front or the back.
  { id: 162, place: 'storm', role: 'use', dots: 1,
    rows: ['..r..', '.ybb.', 'br.yb', '.bbr.', '..y..'],
    floor: ['.....', '.....', '.....', '~....', '.~...'],
    four: true,
    plan: [{ a: 9, b: 14 }, { a: 16, b: 21 }, { a: 2, b: 7 }],
  },

  // A diamond on one floe and a cross on the other, with the hat for everybody at its foot.
  { id: 163, place: 'storm', role: 'twist', dots: 2,
    rows: ['.r.y.b', 'r.y.b.', '.r.*.b'],
    floes: 2,
    plan: [{ a: 6, b: 7 }, { a: 8, b: 9 }],
  },

  // The fish basket in a ring of friends: it has to end on the right, and Pip walks there last.
  { id: 164, place: 'storm', role: 'choice', dots: 2,
    rows: ['.rry.', 'r...b', 'y.F.b', '.y.b.'],
    pip: 'left',
    goal: 'right',
    plan: [{ a: 0, b: 5, pip: 'left' }, { a: 18, b: 19, pip: 'left' }, { a: 0, b: 5, pip: 'right' }],
  },

  // A woolly hat and a winding path, with two friends frozen: a rest with a long chain.
  { id: 165, place: 'storm', role: 'breather', dots: 1,
    rows: ['.b.bBg', '.y.g..', 'ybb..G', 'g.ybgg'],
    floes: 2,
    plan: [{ a: 15, b: 21 }, { a: 18, b: 19 }, { a: 20, b: 21 }],
  },

  // A doorway and a snowman with an ice block for a foot: the block stops the last slide.
  { id: 166, place: 'storm', role: 'think', dots: 2,
    rows: ['gyy.g.', 'r.gybg', 'g.r.b.', '...rgb'],
    floor: ['......', '......', '...#..', '......'],
    floes: 2,
    plan: [{ a: 22, b: 23 }, { a: 3, b: 9 }, { a: 6, b: 7 }, { a: 17, b: 23 }, { a: 20, b: 21 }],
  },

  // A wheel of penguins round a hole: one has no two friends, and the floe tips four ways.
  { id: 167, place: 'storm', role: 'think', dots: 2,
    rows: ['.brb.', 'r.b.r', 'bg.gb', 'g.g.b', '.bgg.'],
    floor: ['.....', '.....', '..o..', '.....', '.....'],
    four: true,
    plan: [{ a: 17, b: 18 }, { a: 1, b: 6 }, { a: 15, b: 16 }],
  },

  // A horseshoe of friends round the sleeping sea elephant, as a shelter from the storm.
  { id: 168, place: 'storm', role: 'think', dots: 2,
    rows: ['ggygy', '....y', '..E.r', 'yyrry'],
    four: true,
    plan: [{ a: 14, b: 19 }, { a: 2, b: 3 }, { a: 17, b: 18 }],
  },

  // A cross and a cup: the hardest of this part, with the hat for everybody on the cup's rim.
  { id: 169, place: 'storm', role: 'peak', dots: 3,
    rows: ['y.y*.r', '.y.b.r', 'b.brbb'],
    floes: 2,
    plan: [{ a: 15, b: 16 }, { a: 1, b: 7 }, { a: 16, b: 17 }, { a: 12, b: 13 }],
  },

  // Two fir trees in the snow, full of friends: the feast, with five swaps.
  { id: 170, place: 'storm', role: 'feast', dots: 1,
    rows: ['.b..g.', 'br..rg', 'rgbgrr', 'rgbbgb'],
    floor: ['~.~...', '......', '......', '......'],
    floes: 2,
    plan: [{ a: 22, b: 23 }, { a: 6, b: 7 }, { a: 14, b: 20 }, { a: 12, b: 18 }, { a: 17, b: 23 }],
  },
];
